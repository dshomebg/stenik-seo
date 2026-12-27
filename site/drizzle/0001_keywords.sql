CREATE TABLE "keywords" (
	"id" serial PRIMARY KEY NOT NULL,
	"client_id" integer NOT NULL,
	"text" text NOT NULL,
	"source" text DEFAULT 'bot' NOT NULL,
	"requested_by_client" boolean DEFAULT false NOT NULL,
	"volume" integer,
	"difficulty" integer,
	"position" integer,
	"url" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "report_files" (
	"id" serial PRIMARY KEY NOT NULL,
	"client_id" integer NOT NULL,
	"kind" text NOT NULL,
	"file" text NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "keywords" ADD CONSTRAINT "keywords_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "report_files" ADD CONSTRAINT "report_files_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "keywords_client_text" ON "keywords" USING btree ("client_id","text");--> statement-breakpoint
CREATE INDEX "report_files_client" ON "report_files" USING btree ("client_id");