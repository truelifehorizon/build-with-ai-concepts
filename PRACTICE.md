# Practice — DotNet2: Program.cs Explained

- [ ] Predict first (P0), then run the prompt and compare with the worked example
- [ ] Every service registered before Build; every Use call after it
- [ ] Register versus Use: AddCors without UseCors means no CORS headers
- [ ] Pipeline order: exception handler, HTTPS, CORS, authentication, authorization, endpoints
- [ ] Request travels in, response travels back out in reverse order
- [ ] Configuration sources in override order; later sources win
- [ ] Library:PageSize in JSON versus Library__PageSize as an environment variable
- [ ] Development, Staging, Production; unset environment means Production
- [ ] User secrets only load with a UserSecretsId in the project file
- [ ] No secret in git: placeholders committed, real values in user secrets or environment
- [ ] Health endpoint mapped if health checks are registered; it proves the process, not the database
- [ ] Compare generated code with practice/ before keeping it
