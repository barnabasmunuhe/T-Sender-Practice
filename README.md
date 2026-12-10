# T-Sender Practice

A Web3 frontend and smart contract project that recreates the core functionality of the **TSender token airdrop application**.

The goal is to simulate the existing TSender experience: connect a wallet, select an ERC-20 token, provide multiple recipient addresses and token amounts, approve the required allowance, and distribute tokens to multiple wallets in a single transaction.

This project combines Next.js, RainbowKit, Wagmi, Viem, Solidity, and Foundry.

## Project Status

<badge color="success">In Progress</badge>

### Completed

- [x] Created the Next.js application using TypeScript.
- [x] Implemented the application layout and main page.
- [x] Integrated RainbowKit for wallet connection.
- [x] Configured Wagmi and Viem.
- [x] Added Ethereum Sepolia to the supported networks.
- [x] Recovered and integrated the TSender frontend components.
- [x] Added the official TSender Solidity implementation to `contracts/TSender.sol`.
- [x] Configured Foundry inside the frontend project.
- [x] Successfully compiled the TSender contract using Foundry.
- [x] Initialized this project as an independent Git repository.
- [x] Created the public GitHub repository.

### Current Development

- [ ] Deploy TSender to a local Anvil network.
- [ ] Create and deploy an ERC-20 mock token for testing.
- [ ] Deploy separate TSender and mock-token instances to Sepolia and Optimism Sepolia.
- [ ] Configure the frontend with the new deployment addresses.
- [ ] Connect the airdrop form to the smart contract.
- [ ] Implement ERC-20 allowance and approval handling.
- [ ] Execute multi-recipient token airdrops.
- [ ] Display transaction status, hash, and relevant details.
- [ ] Validate inputs and handle transaction errors.
- [ ] Write and run smart contract tests.
- [ ] Test the complete application on all supported testnets.

## Target Functionality

The application will simulate the core TSender workflow:

1. Connect an EVM-compatible wallet.
2. Select or enter an ERC-20 token address.
3. Enter recipient wallet addresses.
4. Specify the token amount for each recipient.
5. Calculate the total amount to be distributed.
6. Validate recipient addresses and corresponding amounts.
7. Approve the TSender contract to spend the required token amount.
8. Execute the airdrop transaction.
9. Display transaction progress and confirmation details.

### Core Smart Contract Function

The application will interact with the following Solidity function:

```solidity
function airdropERC20(
    address tokenAddress,
    address[] calldata recipients,
    uint256[] calldata amounts,
    uint256 totalAmount
) external;
```

The contract also exposes a helper function for validating recipient and amount arrays.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Wallet connection | RainbowKit |
| Web3 integration | Wagmi, Viem |
| Smart contracts | Solidity |
| Development framework | Foundry |
| Package manager | pnpm |
| Networks | Anvil, Sepolia, Optimism Sepolia |
| Deployment target | Vercel |

## Project Structure

```text
T-Sender-Practice/
├── contracts/
│   └── TSender.sol
├── script/
├── test/
├── src/
│   ├── app/
│   ├── components/
│   │   └── ui/
│   ├── constants.ts
│   ├── rainbowKitConfig.tsx
│   └── utils/
├── foundry.toml
├── package.json
├── pnpm-lock.yaml
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- pnpm
- Foundry
- An EVM-compatible wallet

### Install dependencies

```bash
pnpm install
```

### Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=YOUR_PROJECT_ID
```

### Start the frontend

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build smart contracts

```bash
forge build
```

### Run smart contract tests

```bash
forge test
```

## Deployment Strategy

All initial deployments and application testing will use test networks only.

| Network | Chain ID | Status |
|---|---:|---|
| Anvil | 31337 | Deployment pending |
| Sepolia | 11155111 | Deployment pending |
| Optimism Sepolia | 11155420 | Deployment pending |

Each network will have its own TSender contract and mock ERC-20 token deployment. The frontend will use the corresponding addresses based on the connected network.

No mainnet deployment is currently planned.

## Final Goal

Deliver a functional TSender-style application that reproduces the essential user experience of the existing TSender app.

A user should be able to connect their wallet, select a token, distribute ERC-20 tokens to multiple recipients, approve transactions, and monitor the results through a clean and responsive interface.

The project will also serve as a practical environment for understanding frontend-to-smart-contract integration, ERC-20 approvals, multi-recipient transfers, Foundry deployments, and EVM testnet interactions.

## Deployment

The frontend will be deployed to Vercel after the core application functionality has been implemented and tested.

**Repository:** [T-Sender-Practice](https://github.com/barnabasmunuhe/T-Sender-Practice)