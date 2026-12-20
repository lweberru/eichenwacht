resource "stackit_objectstorage_bucket" "backups" {
  project_id = var.project_id
  name       = "eichenwacht-backups-eu01"
  region     = "eu01"
  lifecycle {
    prevent_destroy = true
  }
}

resource "stackit_objectstorage_credentials_group" "backups" {
  project_id = var.project_id
  name       = "eichenwacht-backup-writer"
  region     = "eu01"
  depends_on = [stackit_objectstorage_bucket.backups]
}

resource "stackit_objectstorage_credential" "backups" {
  project_id           = var.project_id
  credentials_group_id = stackit_objectstorage_credentials_group.backups.credentials_group_id
  region               = "eu01"
}

output "backup_bucket" {
  value = stackit_objectstorage_bucket.backups.name
}
