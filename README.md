# Salesforce Capability Map

I've created this as a simple way to present Salesforce Capabilities as a Functional Capability Map. This is a very high level overview and very much is work in progress.

A Functional Capability Map is a strategic tool used in business and technology management to visualise and categorise the capabilities of an organisation or system. It provides a high-level overview of what an organisation can do, focusing on its functions, processes, and resources, rather than how these are implemented.

Key Features of a Functional Capability Map:

1. Hierarchy of Capabilities: It typically displays capabilities in a hierarchical structure, from high-level core capabilities down to more specific sub-capabilities.
2. Business Focus: The map focuses on what the business needs to achieve its goals, making it a powerful tool for aligning business strategy with operational execution.
3. Cross-Functional: A functional capability map spans across different departments or areas within an organisation, identifying capabilities that may exist in different silos but contribute to the same overall function.
4. Abstract Representation: It is abstracted from technology, processes, and organisational structures. The map concentrates on “what” the organisation does rather than “how” it does it.
5. Strategic Planning Tool: It helps in identifying gaps, redundancies, and areas for improvement. It’s often used in strategic planning, mergers and acquisitions, and IT alignment.
6. Roadmap Foundation: It can serve as the foundation for developing roadmaps, prioritising investments, and guiding transformation efforts by aligning them with the organisation’s capabilities.

_Example of Functional Capability Map Components:_

- Core Capabilities: These are the primary functions that drive the business, such as “Product Development,” “Sales and Marketing,” “Customer Service,” etc.
- Supporting Capabilities: These include functions that support the core activities, like “HR Management,” “Finance,” “IT Support,” etc.
- Enabling Capabilities: These might be more specific functions or technologies that enable the primary capabilities, such as “Data Analytics,” “Compliance Management,” or “Supply Chain Optimisation.”

You can preview the current version, from this repository using the following link 👉 [Live Demo](https://conrjac.github.io/SalesforceCapabilityMap/)

[![Salesforce Functional Capability Map: header with section shortcuts, search toolbar and capability cards grouped by layer](.github/screenshot.jpg)](https://conrjac.github.io/SalesforceCapabilityMap/)

## Features

- **15 capability areas**, from Channels and AI through Sales, Service, Commerce, Data 360 and Analytics to Platform and Integration, plus an Industries section grouped by sector.
- **AIforce row** covering Salesforce's 2026 AI surfaces: Claudeforce (Salesforce in Claude), Slackforce, Agentforce Coworker, ChatGPTforce, Geminiforce, Copilotforce and Headless Toolkit.
- **Search** - type in the box at the top to highlight matching capabilities and see how many match.
- **New badges** mark capabilities Salesforce released in the last year. A badge disappears a year after it was added.
- **Capability cards** - click any capability for its availability, former names, description, example use case, key business capabilities, related capabilities, documentation and pricing links, and when it was last checked. Search also matches former names.
- **Card links** - every card has its own address, such as `#card=agent-memory`; use **Copy link** to share it. Ctrl or Cmd click goes straight to Help.
- **Works on phones** - the grid collapses to a single column on small screens.
- **Header** with live counts, jump-to-section buttons, a "Show only New" filter, a Print button and a link to suggest a capability.
- **Prints cleanly** on A3 landscape, without the search bar and with sections kept whole.

If you have any ideas how I can improve this, or if I've made any mistakes, then please [raise an issue](https://github.com/conrjac/SalesforceCapabilityMap/issues/new).

## Editing the map

All capabilities live in `data.json`. Sections appear in the order they are listed. Each section has an `id`, a `title`, a `layer` (the heading it sits under), an `icon` (a symbol id in `icons.svg`, taken from [Lucide](https://lucide.dev)), a `color`, `wide` (true to span the full width) and either `items` or `groups` of items. Each item has a `name`, a `desc`, `caps` (a list of key business capabilities), a `status`, a `use` case, `related` item names, optionally `former`, `doc`, `pricing`, and `source` with `verified` (the date it was checked), a `url` (a Salesforce Help search by default; replace it with a direct article link when you have one) and optionally `"new": "YYYY-MM-DD"` (the date you add it) to show the New badge.

Check the data before you commit (GitHub runs the same check on every push and pull request):

```bash
node check-data.mjs
```

The page loads `data.json` with `fetch`, so open it over http rather than as a local file:

```bash
python3 -m http.server
```

A monthly GitHub Action runs `node check-links.mjs`, which reports links that no longer load, cards checked more than 90 days ago and expired New badges.

See [CONTRIBUTING.md](CONTRIBUTING.md) to suggest or make a change.

## Disclaimer

Unofficial: not affiliated with or endorsed by Salesforce. Salesforce and product names are trademarks of Salesforce, Inc. or their owners.

## Licence

[MIT](LICENSE). Icons are from [Lucide](https://lucide.dev) under the ISC licence.
