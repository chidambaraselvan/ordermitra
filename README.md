# OrderMitra

OrderMitra is a Next.js chat application for a small Indian retail shop. It helps users search customer orders and includes a confirmation gate before cancellation.

## Features

- Chat interface for order questions
- Customer and status-based order search
- Confidence indicators for assistant responses
- Stop and retry controls
- Cancellation acknowledgement dialog
- Jest and React Testing Library coverage

## Requirements

- Node.js 20 or newer
- npm
- An Anthropic API key for live chat responses

## Setup

```bash
npm install
```

Create a `.env.local` file and add:

```env
ANTHROPIC_API_KEY=your_api_key
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tests

Run the complete test suite:

```bash
npm test
```

Run tests once in a CI-style, serial pass:

```bash
npm test -- --runInBand
```

Generate a coverage report:

```bash
npm run test:coverage
```

Watch tests during development:

```bash
npm run test:watch
```

## Available Scripts

- `npm run dev` — Start the development server
- `npm run build` — Create a production build
- `npm start` — Run the production build
- `npm test` — Run Jest tests
- `npm run test:coverage` — Run tests and generate coverage
- `npm run test:watch` — Run Jest in watch mode

## Main Structure

```text
app/                     Next.js pages and chat API route
components/              Chat panel, badge, toggle, and cancellation dialog
lib/orders.ts            In-memory order data
lib/tools/               Search and cancellation tools
```

## Testing Approach

Tests mock the `useChat` hook for deterministic results and use visible text, roles, and user interactions to verify behavior. The suite covers successful paths, empty/error states, streaming controls, confidence levels, and cancellation safety guards.
