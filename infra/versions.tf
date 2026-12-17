terraform {
  required_version = ">= 1.10.0, < 2.0.0"
  required_providers {
    stackit = {
      source  = "stackitcloud/stackit"
      version = "0.124.0"
    }
  }
}

provider "stackit" {
  default_region           = "eu01"
  service_account_key_path = var.service_key_path
}
variable "service_key_path" {
  type = string
}
variable "project_id" {
  type = string
}
