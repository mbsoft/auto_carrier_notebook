# Terraform creates the secret resource (named container) but NOT a version.
# The actual key value must be added manually after the first terraform apply:
#
#   echo -n 'YOUR_KEY_HERE' | \
#     gcloud secrets versions add nextbillion-api-key \
#       --data-file=- \
#       --project=YOUR_PROJECT_ID
#
# The -n flag prevents a trailing newline from being included in the secret value.
# After adding the version, re-run deploy.sh to deploy a revision that can read it.

resource "google_secret_manager_secret" "nextbillion_api_key" {
  project   = var.project_id
  secret_id = "nextbillion-api-key"

  replication {
    auto {}
  }

  depends_on = [google_project_service.secretmanager]
}
