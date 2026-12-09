#!/bin/sh

set -e

# Wait for Ganache to respond to a test-request
while ! curl -H "Content-Type: application/json" -X POST --data '{"id":0,"jsonrpc":"2.0","method":"web3_clientVersion","params":[]}' http://ganache-cli:8545; do
  echo "Waiting for Ganache on port 8545..."
  sleep 0.5
done

# Bindings-only snapshot: Solidity platform tree not vendored; path kept for full monorepo layouts.
cd apps/grotinz-contracts/platform

cp .env.docker .env

pnpm run contracts:deploy:docker
pnpm run graph:all:docker

echo "Local chain and subgraph ready at http://127.0.0.1:8000/subgraphs/name/local/local"
