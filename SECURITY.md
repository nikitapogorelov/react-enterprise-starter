# Security Policy

Do not report vulnerabilities in public issues. Use GitHub private vulnerability reporting for this repository and include reproduction steps, impact, and affected versions.

This repository contains a demonstration authentication system. Its MSW credentials and browser-managed mock tokens are intentionally public and must not be reused as a production authentication design. Production deployments should use a server-issued Secure, HttpOnly, SameSite refresh cookie and a real identity provider.
