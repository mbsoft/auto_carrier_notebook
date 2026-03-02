#!/usr/bin/env bash
# deploy.sh — Build, push, and deploy atp-optimizer to GCP Cloud Run.
#
# Usage:
#   ./deploy.sh <project_id> [image_tag]
#
# Arguments:
#   project_id   Required. Your GCP project ID.
#   image_tag    Optional. Defaults to the short git SHA (or "latest" if not in a git repo).
#
# Prerequisites:
#   - gcloud CLI installed and authenticated (gcloud auth login)
#   - Docker running locally
#   - Terraform >= 1.5 installed
#   - terraform/terraform.tfvars exists (copy from terraform/terraform.tfvars.example)
#
# First-time setup:
#   1. Copy terraform/terraform.tfvars.example to terraform/terraform.tfvars and set project_id.
#   2. Run: ./deploy.sh YOUR_PROJECT_ID
#   3. After apply completes, populate the secret (printed as Terraform output):
#        echo -n 'YOUR_NEXTBILLION_KEY' | \
#          gcloud secrets versions add nextbillion-api-key \
#            --data-file=- --project=YOUR_PROJECT_ID
#   4. Re-run: ./deploy.sh YOUR_PROJECT_ID  (new revision picks up the secret)

set -euo pipefail

# ── Arguments ─────────────────────────────────────────────────────────────────

PROJECT_ID="${1:-}"
if [[ -z "$PROJECT_ID" ]]; then
  echo "ERROR: project_id is required." >&2
  echo "Usage: $0 <project_id> [image_tag]" >&2
  exit 1
fi

# Default to short git SHA for traceability; fall back to "latest".
DEFAULT_TAG=$(git rev-parse --short HEAD 2>/dev/null || echo "latest")
IMAGE_TAG="${2:-$DEFAULT_TAG}"

REGION="us-central1"
REGISTRY="${REGION}-docker.pkg.dev/${PROJECT_ID}/atp-optimizer"
IMAGE="${REGISTRY}/atp-optimizer:${IMAGE_TAG}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
TERRAFORM_DIR="${SCRIPT_DIR}/terraform"

echo "==> Project:   ${PROJECT_ID}"
echo "==> Region:    ${REGION}"
echo "==> Image:     ${IMAGE}"
echo ""

# ── Step 1: Configure Docker auth ─────────────────────────────────────────────

echo "==> [1/5] Configuring Docker auth for Artifact Registry..."
gcloud auth configure-docker "${REGION}-docker.pkg.dev" --quiet

# ── Step 2: Pre-apply registry (handles first-run chicken-and-egg) ────────────
# The Artifact Registry repository must exist before we can push the image.
# This targeted apply creates only the registry (and its API dependency),
# which is safe to run even if the registry already exists.

echo "==> [2/5] Ensuring Artifact Registry repository exists..."
cd "${TERRAFORM_DIR}"
terraform init -input=false -reconfigure
terraform apply \
  -input=false \
  -auto-approve \
  -target=google_project_service.artifactregistry \
  -target=google_artifact_registry_repository.atp_optimizer \
  -var="project_id=${PROJECT_ID}" \
  -var="image_tag=${IMAGE_TAG}"
cd "${SCRIPT_DIR}"

# ── Step 3: Build the Docker image ────────────────────────────────────────────
# --platform linux/amd64 is required when building on Apple Silicon (arm64)
# since Cloud Run runs on x86_64. Omitting this flag causes an exec format error.

echo "==> [3/5] Building Docker image (linux/amd64)..."
docker build \
  --platform linux/amd64 \
  --tag "${IMAGE}" \
  --tag "${REGISTRY}/atp-optimizer:latest" \
  "${SCRIPT_DIR}"

# ── Step 4: Push to Artifact Registry ─────────────────────────────────────────

echo "==> [4/5] Pushing image to Artifact Registry..."
docker push "${IMAGE}"
docker push "${REGISTRY}/atp-optimizer:latest"

# ── Step 5: Full Terraform apply ──────────────────────────────────────────────

echo "==> [5/5] Running terraform apply..."
cd "${TERRAFORM_DIR}"
terraform apply \
  -input=false \
  -auto-approve \
  -var="project_id=${PROJECT_ID}" \
  -var="image_tag=${IMAGE_TAG}"

echo ""
echo "==> Deployment complete!"
echo ""
echo "Cloud Run URL:"
terraform output -raw cloud_run_url
echo ""
echo ""

# Remind about the secret on first run.
echo "-----------------------------------------------------------------------"
echo "NOTE: If this is the first deploy, the container cannot start yet"
echo "because the secret has no value. Populate it with:"
echo ""
terraform output -raw add_secret_version_command
echo ""
echo ""
echo "Then re-run this script to deploy a revision that can read the secret."
echo "-----------------------------------------------------------------------"
