resource "terraform_data" "tls" {
  depends_on = [stackit_security_group_rule.inbound]
  triggers_replace = [
    stackit_server.game.id, stackit_public_ip.game.ip, filesha256("tls.sh"),
    filesha256("web.sh"), filesha256("remote.sh")
  ]
  provisioner "local-exec" {
    command     = "bash tls.sh"
    environment = local.host
  }
}
output "game_url" {
  value = "https://${stackit_public_ip.game.ip}/"
}
