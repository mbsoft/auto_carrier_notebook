output "cloud_run_url" {
  description = "The HTTPS URL of the deployed Cloud Run service."
  value       = google_cloud_run_v2_service.atp_optimizer.uri
}

output "artifact_registry_url" {
  description = "Base URL of the Artifact Registry repository."
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/atp-optimizer"
}

output "image_url" {
  description = "Full image URL with the deployed tag."
  value       = "us-central1-docker.pkg.dev/${var.project_id}/atp-optimizer/atp-optimizer:${var.image_tag}"
}

output "service_account_email" {
  description = "Email of the Cloud Run service account."
  value       = google_service_account.cloudrun_sa.email
}

output "secret_name" {
  description = "Secret Manager secret ID for NEXTBILLION_API_KEY."
  value       = google_secret_manager_secret.nextbillion_api_key.secret_id
}

output "add_secret_version_command" {
  description = "Run this command to populate the NEXTBILLION_API_KEY secret value."
  value       = "echo -n 'YOUR_KEY_HERE' | gcloud secrets versions add ${google_secret_manager_secret.nextbillion_api_key.secret_id} --data-file=- --project=${var.project_id}"
}
