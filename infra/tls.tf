variable "game_domain" {
  type        = string
  default     = ""
  description = "Optional DNS name pointing at the game IP, without scheme or port."
  validation {
    condition     = var.game_domain == "" || (length(var.game_domain) <= 253 && can(regex("^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?[.])+[a-z]{2,63}$", var.game_domain)))
    error_message = "Use a lowercase, fully qualified DNS name."
  }
}

resource "terraform_data" "tls" {
  depends_on = [stackit_security_group_rule.inbound]
  triggers_replace = [
    stackit_server.game.id, stackit_public_ip.game.ip, filesha256("tls.sh"),
    filesha256("web.sh"), filesha256("remote.sh"), var.game_domain
  ]
  provisioner "local-exec" {
    command     = "bash tls.sh"
    environment = merge(local.host, { GAME_DOMAIN = var.game_domain })
  }
}
output "game_url" {
  value = "https://${coalesce(var.game_domain, stackit_public_ip.game.ip)}/"
}
