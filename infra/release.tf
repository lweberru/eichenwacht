variable "model" {
  type    = string
  default = "cortecs/Llama-3.3-70B-Instruct-FP8-Dynamic"
  validation {
    condition     = can(regex("^[A-Za-z0-9._/-]+$", var.model))
    error_message = "Expected a model ID."
  }
}

variable "start_game" {
  type    = bool
  default = true
}

variable "forward_existing" {
  type    = bool
  default = false
}

locals {
  host    = { GAME_IP = stackit_public_ip.game.ip }
  files   = setunion(fileset("..", "client/**"), fileset("..", "server/**"), toset(["package.json"]))
  release = sha256(jsonencode({ for f in local.files : f => filesha256("../${f}") }))
}

resource "terraform_data" "release" {
  depends_on = [terraform_data.tls, stackit_server_volume_attach.world]
  triggers_replace = [
    stackit_server.game.id, stackit_public_ip.game.ip, stackit_modelserving_token.quests.token_id,
    var.model, local.release, filesha256("deploy.sh"), filesha256("remote.sh"), filesha256("game.service"),
    filesha256("eichenwacht-backup.service"), filesha256("eichenwacht-backup.timer"),
    stackit_objectstorage_bucket.backups.name, stackit_objectstorage_credential.backups.credential_id,
    stackit_volume.world.volume_id, filesha256("world-disk.sh")
  ]
  provisioner "local-exec" {
    command = "bash deploy.sh"
    environment = merge(local.host, {
      OPENAI_API_KEY    = stackit_modelserving_token.quests.token
      OPENAI_MODEL      = var.model
      RELEASE_ID        = local.release
      WORLD_DISK        = stackit_volume.world.volume_id
      BACKUP_BUCKET     = stackit_objectstorage_bucket.backups.name
      BACKUP_ACCESS_KEY = stackit_objectstorage_credential.backups.access_key
      BACKUP_SECRET_KEY = stackit_objectstorage_credential.backups.secret_access_key
    })
  }
}

resource "terraform_data" "live" {
  count            = var.start_game ? 1 : 0
  triggers_replace = [terraform_data.release.id, terraform_data.tls.id, filesha256("activate.sh")]
  provisioner "local-exec" {
    command     = "bash activate.sh"
    environment = local.host
  }
}

resource "terraform_data" "forward" {
  count            = var.start_game && var.forward_existing ? 1 : 0
  depends_on       = [terraform_data.live]
  triggers_replace = [stackit_public_ip.game.ip, filesha256("forward.sh")]
  provisioner "local-exec" {
    command     = "bash forward.sh"
    environment = local.host
  }
}
