resource "google_cloud_run_v2_service" "atp_optimizer" {
  project  = var.project_id
  name     = var.service_name
  location = var.region

  template {
    service_account = google_service_account.cloudrun_sa.email

    scaling {
      min_instance_count = var.min_instances
      max_instance_count = var.max_instances
    }

    containers {
      image = "us-central1-docker.pkg.dev/${var.project_id}/atp-optimizer/atp-optimizer:${var.image_tag}"

      resources {
        limits = {
          memory = var.memory
          cpu    = var.cpu
        }
        # cpu_idle = true: CPU is throttled when not handling requests.
        # Correct for scale-to-zero (min_instances = 0) workloads.
        cpu_idle = true
      }

      ports {
        container_port = 8080
        name           = "http1"
      }

      # NEXTBILLION_API_KEY is read from Secret Manager at container startup.
      # The app reads process.env.NEXTBILLION_API_KEY in app/api/optimize/route.ts.
      env {
        name = "NEXTBILLION_API_KEY"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.nextbillion_api_key.secret_id
            version = "latest"
          }
        }
      }

      env {
        name  = "NODE_ENV"
        value = "production"
      }

      # Startup probe: prevents Cloud Run from marking the instance unhealthy
      # during the cold-start window of the Next.js standalone server.
      startup_probe {
        http_get {
          path = "/"
          port = 8080
        }
        initial_delay_seconds = 5
        period_seconds        = 5
        failure_threshold     = 10
        timeout_seconds       = 3
      }

      # Liveness probe: restarts the container if it becomes unresponsive.
      liveness_probe {
        http_get {
          path = "/"
          port = 8080
        }
        period_seconds    = 30
        failure_threshold = 3
        timeout_seconds   = 5
      }
    }
  }

  depends_on = [
    google_project_service.run,
    google_secret_manager_secret_iam_member.cloudrun_sa_secret_accessor,
    google_artifact_registry_repository_iam_member.cloudrun_sa_ar_reader,
  ]
}
