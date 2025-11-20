CREATE TABLE IF NOT EXISTS "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"password" varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	"github_username" varchar(255),
	"avatar_url" text,
	"role" varchar(50) DEFAULT 'user',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "container_metrics" (
	"id" serial PRIMARY KEY NOT NULL,
	"deployment_id" integer,
	"cpu_usage" varchar(50),
	"memory_usage" varchar(50),
	"network_in" varchar(50),
	"network_out" varchar(50),
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "deployment_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"deployment_id" integer,
	"action" varchar(50) NOT NULL,
	"status" varchar(50) NOT NULL,
	"message" varchar(500),
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "deployments" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"subdomain" varchar(255) NOT NULL,
	"container_name" varchar(255) NOT NULL,
	"source_type" varchar(50) DEFAULT 'image' NOT NULL,
	"repo_url" varchar(500),
	"branch" varchar(255),
	"image" varchar(500) NOT NULL,
	"host" varchar(255) NOT NULL,
	"internal_port" integer NOT NULL,
	"status" varchar(50) DEFAULT 'active' NOT NULL,
	"env" jsonb,
	"metadata" jsonb,
	"deployed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "deployments_subdomain_unique" UNIQUE("subdomain")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "container_metrics" ADD CONSTRAINT "container_metrics_deployment_id_deployments_id_fk" FOREIGN KEY ("deployment_id") REFERENCES "deployments"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "deployment_logs" ADD CONSTRAINT "deployment_logs_deployment_id_deployments_id_fk" FOREIGN KEY ("deployment_id") REFERENCES "deployments"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "deployments" ADD CONSTRAINT "deployments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
