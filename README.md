[![Quality gate status](https://sonarcloud.io/api/project_badges/measure?project=tabiya-tech_taxonomy-model-application&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=tabiya-tech_taxonomy-model-application)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)  

[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=tabiya-tech_taxonomy-model-application&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=tabiya-tech_taxonomy-model-application)
[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=tabiya-tech_taxonomy-model-application&metric=reliability_rating)](https://sonarcloud.io/summary/new_code?id=tabiya-tech_taxonomy-model-application)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=tabiya-tech_taxonomy-model-application&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=tabiya-tech_taxonomy-model-application)
[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=tabiya-tech_taxonomy-model-application&metric=bugs)](https://sonarcloud.io/summary/new_code?id=tabiya-tech_taxonomy-model-application)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=tabiya-tech_taxonomy-model-application&metric=coverage)](https://sonarcloud.io/summary/new_code?id=tabiya-tech_taxonomy-model-application)

# Taxonomy Model App

Welcome to the Taxonomy Model App! This open-source project enables users to seamlessly explore and modify taxonomy models within the platform.

## Project Overview

The Taxonomy Model App is a crucial component of our platform, allowing users to interact with and enhance taxonomy models. Taxonomy models play a pivotal role in organizing and categorizing data effectively. By contributing to this project, you'll be helping improve data organization and accessibility.

## Related Repositories

The Taxonomy Model App is the code of Tabiya's Open Taxonomy Platform
([taxonomy.tabiya.tech](https://taxonomy.tabiya.tech)). [Compass Connect](https://github.com/tabiya-tech/compass-connect), Tabiya's
open-source career guidance platform, downloads a taxonomy export from the Open Taxonomy Platform on its first start
and builds its occupation and skill search from it. The Compass Connect README lists the other Tabiya tools it uses.

## Table of Contents

- **[API Specifications](api-specifications)**: Explore the API Specifications directory for detailed insights into the API documentation.
- **[Infrastructure As Code (IaC)](iac)**: Explore the Infrastructure as code(IAC) directory for detailed insights about the infrastructure-as-code components.
- **[Frontend](frontend)**: Explore the Frontend directory for detailed insights about the frontend react project.
- **[Backend](backend)**: Explore the Backend directory for detailed insights about the backend Node.js project.
- **[Authentication](auth.md)**: Explore the Authentication document for detailed insights about the authentication mechanism.
- **[Locales](locales)**: Explore the Locales directory for detailed insights about the locales used in the project.
- **[Getting Started](#getting-started)**: Easy steps to set up your environment and start contributing.
- **[Contribution Guidelines](#contribution-guidelines)**: Help us improve the project by contributing to various aspects.
- **[Deployment Guidelines](#deployment-guidelines)**: How the project is deployed.
- **[License](#license)**: The project is licensed under MIT License.
- **[@tabiya/prettier-config](%40tabiya%2Fprettier-config)**: The configuration for [prettier](CONTRIBUTING.md#code-style--testing).

## Architecture Overview
The image below shows a high level overview of the solution architecture of the Taxonomy Model App.

![Tabiya Architecture Overview](https://lucid.app/publicSegments/view/7dc82517-6cc1-4920-9eb0-b1c8f8f8b807/image.png)

There is a more detailed architecture diagram in the [IaC Readme](iac/README.md).

## Getting Started

To work with this repository you should have a system with a bash compatible terminal (linux, macOS, cygwin) as most of the scripts are written for bash and will not work on windows cmd or powershell.

1. Fork the repository and clone it to your local environment.
2. Set up the subproject you want to work on, by following its README: [frontend](frontend/README.md), [backend](backend/README.md), [API specifications](api-specifications/readme.md), [locales](locales/README.md) or [IaC](iac/README.md).
3. Follow the [Contributing guide](CONTRIBUTING.md) to make your change, run the checks and open a pull request.

## Contribution Guidelines

Contributions are welcome: bug reports, feature ideas, documentation improvements, tests, and code! They help provide access to labor market taxonomy data in lower and middle income countries.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) for how to report issues, set up locally, run checks, and open a pull request.
- Please follow our [Code of Conduct](CODE_OF_CONDUCT.md) when participating in this project.
- To report a security vulnerability, follow our [Security Policy](SECURITY.md) instead of opening a public issue.

## Deployment Guidelines

🚀 For deployment guidelines, please refer to the [Deployment Guidelines](deployment-guidelines.md) 🚀

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for more information.  

[![SonarCloud](https://sonarcloud.io/images/project_badges/sonarcloud-white.svg)](https://sonarcloud.io/summary/new_code?id=tabiya-tech_taxonomy-model-application)

