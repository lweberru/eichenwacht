variable "ssh_source" {
  type = string
  validation {
    condition     = can(cidrnetmask(var.ssh_source)) && endswith(var.ssh_source, "/32")
    error_message = "Use a single management IPv4 address with /32."
  }
}
variable "key_version" {
  type    = string
  default = "1"
}

resource "stackit_network" "game" {
  project_id  = var.project_id
  name        = "eisenwacht"
  ipv4_prefix = "192.168.143.0/24"
  routed      = true
}

resource "stackit_security_group" "game" {
  project_id = var.project_id
  name       = "eisenwacht"
  stateful   = true
}

resource "stackit_security_group_rule" "inbound" {
  for_each = {
    http  = { port = 80, cidr = "0.0.0.0/0" }
    https = { port = 443, cidr = "0.0.0.0/0" }
    game  = { port = 8080, cidr = "0.0.0.0/0" }
    ssh   = { port = 22, cidr = var.ssh_source }
  }
  project_id        = var.project_id
  security_group_id = stackit_security_group.game.security_group_id
  direction         = "ingress"
  ether_type        = "IPv4"
  protocol          = { name = "tcp" }
  ip_range          = each.value.cidr
  port_range        = { min = each.value.port, max = each.value.port }
}

resource "stackit_network_interface" "game" {
  project_id         = var.project_id
  network_id         = stackit_network.game.network_id
  security           = true
  security_group_ids = [stackit_security_group.game.security_group_id]
}
resource "stackit_public_ip" "game" {
  project_id           = var.project_id
  network_interface_id = stackit_network_interface.game.network_interface_id
}

resource "stackit_server" "game" {
  project_id         = var.project_id
  name               = "eisenwacht"
  machine_type       = "g2i.2"
  network_interfaces = [stackit_network_interface.game.network_interface_id]
  boot_volume = {
    source_type = "image"
    # Ubuntu 24.04 LTS x86_64 in eu01
    source_id             = "7c68a3f1-6494-416f-a774-ac9a5f22fd31"
    size                  = 20
    delete_on_termination = false
  }
  user_data = join("\n", ["#cloud-config", yamlencode({
    ssh_pwauth          = false
    disable_root        = true
    ssh_authorized_keys = [trimspace(file(".private/deploy.pub"))]
  })])
  lifecycle {
    prevent_destroy = true
  }
}

resource "stackit_volume" "world" {
  project_id        = var.project_id
  name              = "eichenwacht-world"
  availability_zone = stackit_server.game.availability_zone
  size              = 5
  performance_class = "storage_premium_perf4"
  lifecycle {
    prevent_destroy = true
  }
}

resource "stackit_server_volume_attach" "world" {
  project_id = var.project_id
  server_id  = stackit_server.game.server_id
  volume_id  = stackit_volume.world.volume_id
}

resource "stackit_modelserving_token" "quests" {
  project_id          = var.project_id
  name                = "eisenwacht-npc"
  ttl_duration        = "2160h"
  rotate_when_changed = { version = var.key_version }
  lifecycle {
    create_before_destroy = true
  }
}
output "ip" {
  value = stackit_public_ip.game.ip
}
output "model_key_expires" {
  value = stackit_modelserving_token.quests.valid_until
}
