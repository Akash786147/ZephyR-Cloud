## Azure Functions + Azure VM Provisioning and Nested Virtualization (Context)

### Scope
This document explains how to:
- Create a VM from an Azure Function (via ARM/Bicep template).
- Access the VM securely (Azure Bastion, SSH/RDP, Run Command).
- Enable virtualization inside the VM (nested virtualization): Hyper‑V on Windows, KVM on Linux.

---

### Prerequisites
- Azure subscription with permissions to create resource groups and assign roles.
- Azure CLI installed and logged in.
- Azure Function App (Node.js/TypeScript recommended) with system-assigned managed identity.
- A resource group for VMs and networking.

---

### High-level Architecture
- Azure Function exposes an HTTP trigger to request a VM.
- The Function uses its managed identity to call ARM:
  - Creates/updates a resource group.
  - Triggers a deployment using an ARM/Bicep template (recommended) stored as a Template Spec or blob (SAS URL).
- VM access via Azure Bastion (no public IP) or Run Command; optional direct SSH/RDP if you accept a public IP.
- If you need VMs inside the VM, choose a SKU that supports nested virtualization (Dv3/Dv4/Ev3/Ev4/Fsv2/Dasv5 and similar) and install Hyper‑V (Windows) or KVM (Linux).

---

### Permissions and Identity

1) Assign system identity to the Function App:
```bash
az functionapp identity assign -g <func-rg> -n <funcApp>
```

2) Grant RBAC on the VM resource group (simplest = Contributor):
```bash
FUNC_PRINCIPAL_ID=$(az functionapp identity show -g <func-rg> -n <funcApp> --query principalId -o tsv)
VM_RG_ID=$(az group show -n <vm-rg> --query id -o tsv)

az role assignment create \
  --assignee-object-id $FUNC_PRINCIPAL_ID \
  --role "Contributor" \
  --scope $VM_RG_ID
```

3) Function App configuration (App Settings):
- `AZURE_SUBSCRIPTION_ID`: your subscription ID
- `VM_TEMPLATE_URI`: SAS URL to your ARM template JSON (or use Template Specs)

---

### Function: Provision VM via Template (Node.js/TypeScript)

- HTTP request body (example):
```json
{
  "resourceGroupName": "my-vm-rg",
  "location": "eastus",
  "vmName": "vm-demo-01",
  "adminUsername": "azureuser",
  "sshPublicKey": "ssh-rsa AAAA... user@host",
  "vmSize": "Standard_D4s_v3",
  "vnetName": "vnet-demo",
  "subnetName": "subnet-default"
}
```

- Function code:
```typescript
// file: functions/CreateVm/index.ts
import { DefaultAzureCredential } from "@azure/identity";
import { ResourceManagementClient } from "@azure/arm-resources";

export default async function (context, req) {
  try {
    const subscriptionId = process.env.AZURE_SUBSCRIPTION_ID!;
    const templateUri = process.env.VM_TEMPLATE_URI!;
    const {
      resourceGroupName,
      location = "eastus",
      vmName,
      adminUsername,
      sshPublicKey,
      vmSize = "Standard_D4s_v3",
      vnetName = "vnet-default",
      subnetName = "subnet-default"
    } = req.body || {};

    if (!resourceGroupName || !vmName || !adminUsername || !sshPublicKey) {
      context.res = { status: 400, body: { error: "Missing required parameters." } };
      return;
    }

    const cred = new DefaultAzureCredential();
    const rm = new ResourceManagementClient(cred, subscriptionId);

    await rm.resourceGroups.createOrUpdate(resourceGroupName, { location });

    const deploymentName = `vm-${vmName}-${Date.now()}`;
    const parameters = {
      vmName: { value: vmName },
      adminUsername: { value: adminUsername },
      adminPublicKey: { value: sshPublicKey },
      vmSize: { value: vmSize },
      vnetName: { value: vnetName },
      subnetName: { value: subnetName },
      location: { value: location }
    };

    await rm.deployments.beginCreateOrUpdateAndWait(resourceGroupName, deploymentName, {
      properties: {
        mode: "Incremental",
        templateLink: { uri: templateUri },
        parameters
      }
    });

    context.res = { status: 200, body: { ok: true, deploymentName } };
  } catch (e) {
    context.log.error(e);
    context.res = { status: 500, body: { error: e.message } };
  }
}
```

---

### Minimal ARM (or Bicep) Template Expectations

Keep provisioning logic in a template that defines:
- `VirtualNetwork`, `Subnet`, `NetworkSecurityGroup` (allow SSH 22 or RDP 3389 if needed).
- `NetworkInterface`.
- Optional `PublicIPAddress` (omit if using Bastion).
- `VirtualMachine` with parameters: `vmName`, `vmSize`, `adminUsername`, `adminPublicKey` (Linux) or `adminPassword` (Windows), `location`, `vnetName`, `subnetName`.

Example ARM parameters section (JSON):
```json
{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "location": { "type": "string" },
    "vmName": { "type": "string" },
    "vmSize": { "type": "string", "defaultValue": "Standard_D4s_v3" },
    "adminUsername": { "type": "string" },
    "adminPublicKey": { "type": "string" },
    "vnetName": { "type": "string" },
    "subnetName": { "type": "string" }
  },
  "resources": [
    // vnet, subnet, nsg, nic, vm resources here...
  ],
  "outputs": {}
}
```

Tip: Publish as a Template Spec for versioning and RBAC, or store in a private blob with a short-lived SAS for the Function.

---

### Accessing the VM

- Azure Bastion (recommended; no public IP):
```bash
az network bastion tunnel \
  --name <bastionName> \
  --resource-group <rg> \
  --target-resource-id $(az vm show -g <rg> -n <vmName> --query id -o tsv) \
  --resource-port 22 \
  --port 50022

ssh -p 50022 <adminUsername>@127.0.0.1
```

- Run Command (no inbound access required):
```bash
az vm run-command invoke -g <rg> -n <vmName> \
  --command-id RunShellScript \
  --scripts "uname -a"
```

- Start/Stop/Deallocate (example):
```bash
az vm start -g <rg> -n <vmName>
az vm stop -g <rg> -n <vmName>
az vm deallocate -g <rg> -n <vmName>
```

From code (Node.js), use `@azure/arm-compute` clients (e.g., `virtualMachines.beginStartAndWait`, `runCommand`).

---

### Nested Virtualization (VM inside a VM)

- Choose a supported VM size family: Dv3/Dv4, Ev3/Ev4, Fsv2, Dasv5 (and similar).
- No special Azure toggle; support is SKU-dependent.

Windows guest (Hyper‑V):
```powershell
# Windows Server
Install-WindowsFeature -Name Hyper-V -IncludeManagementTools -Restart

# Windows 10/11 Pro/Enterprise
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V -All
```

Linux guest (KVM):
```bash
sudo apt update
sudo apt install -y qemu-kvm libvirt-daemon-system libvirt-clients bridge-utils virtinst virt-manager
sudo usermod -aG libvirt $USER
# re-login to pick up group
```

Optional: If you need "nested-in-nested" (inner VMs running virtualization again), enable nesting in the guest’s hypervisor.
- Linux KVM (Intel):
```bash
echo "options kvm-intel nested=Y" | sudo tee /etc/modprobe.d/kvm-intel.conf
sudo modprobe -r kvm_intel && sudo modprobe kvm_intel
```

Verify on Linux:
```bash
lsmod | grep kvm
[ -e /dev/kvm ] && echo "/dev/kvm present"
```

Create an inner VM (example):
```bash
sudo virt-install \
  --name innervm1 \
  --ram 4096 --vcpus 2 \
  --disk size=40 \
  --os-variant ubuntu22.04 \
  --cdrom /var/lib/libvirt/images/ubuntu-22.04.iso \
  --network network=default
```

---

### Security Recommendations
- Prefer Azure Bastion over public IPs.
- Limit Function App permissions to the target resource group.
- Store secrets in Azure Key Vault; reference them in Function App settings.
- Use SSH keys for Linux; avoid passwords.
- Tag resources; enable activity logs and alerts for deployments.

---

### Troubleshooting
- RBAC errors: verify the Function identity has `Contributor` (or required granular roles) on the resource group.
- Template failures: review deployment operations in the resource group’s Deployments blade.
- Bastion issues: ensure Bastion host is deployed in the same VNet and you are tunneling to the correct VM resource ID.
- Nested virtualization errors: confirm the VM size family supports it and that Hyper‑V/KVM packages are installed correctly.

---


