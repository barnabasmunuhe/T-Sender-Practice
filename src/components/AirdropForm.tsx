"use client";

import InputField from "@/components/ui/InputField";
import TransactionDetails from "@/components/ui/TransactionDetails";
import { useState, useMemo, useEffect } from "react"; // useMemo: Calculates/remeber a value.  // useEffect:enables side effects, saving & retrieving data from localStorage.(performing somthing because something happened.)
import { chainsToTSender, tsenderAbi, erc20Abi } from "@/constants";
import {
  useChainId,
  useConfig,
  useAccount,
  useWriteContract,
  useReadContract,
  useWaitForTransactionReceipt
} from "wagmi"; //wagmi hooks have context of our state & config
import { readContract, waitForTransactionReceipt } from "@wagmi/core";
import { calculateTotal } from "@/utils";

export default function AirdropForm() {
  const [tokenAddress, setTokenAddress] = useState("");
  const [recipientAddress, setRecipientAddress] = useState("");
  const [tokenAmount, setTokenAmount] = useState("");
  const [isInitialized, setIsInitialized] = useState(false); //prevents the save effect from wiping all the saved data on very first render.

  const totals: number = useMemo(
    // caches calculateTotals result to prevent recalculations whenever the component rerenders.
    () => calculateTotal(tokenAmount),
    [tokenAmount],
  );

  const chainId = useChainId(); // antime the user updates to a different chain this hook will update the chainId variable to the new chainId
  const config = useConfig();
  const account = useAccount();

  // 1. Loading saved data ONCE when the component mounts
  useEffect(() => {
    const savedData = localStorage.getItem("tsender_form_data"); //Atomic bundling into a JSON object
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData); //breaking down savedData
        // Updating the state dependancies
        if (parsed.tokenAddress) setTokenAddress(parsed.tokenAddress); //now initializing the tokenAddress variable
        if (parsed.recipientAddress)
          setRecipientAddress(parsed.recipientAddress); //initializing recipientAddress variable
        if (parsed.tokenAmount) setTokenAmount(parsed.tokenAmount); //initializing the tokenAmount variable
      } catch (e) {
        console.error("Failed to parse saved form data", e);
      }
    }
    setIsInitialized(true); //Adjusting the unset initialization to true
  }, []); // [] this reads from the browser memory(localStorage) into React memory(state)

  // 2. Save all data to localStorage whenever any input changes
  useEffect(() => {
    if (isInitialized) {
      //isInitalized variable
      const dataToSave = { tokenAddress, recipientAddress, tokenAmount };
      localStorage.setItem("tsender_form_data", JSON.stringify(dataToSave));
    }
  }, [tokenAddress, recipientAddress, tokenAmount, isInitialized]); //Runs everytime the state dependancies change

  const {
    data: hash,
    isPending: isWalletPending,
    error: writeError,
    writeContractAsync,
  } = useWriteContract(); //hook from wagmi that returns  functions: data: hash, isPending, writeContractAsync that we can work with.
  // Tracks the transaction AFTER the user approves it in MetaMask
  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    isError: isTxError,
  } = useWaitForTransactionReceipt({ hash });
  // Fetch user's token balance to check if they have enough
  const { data: tokenBalance } = useReadContract({
    abi: erc20Abi,
    address: tokenAddress as `0x${string}`,
    functionName: "balanceOf",
    args: [account.address as `0x${string}`],
    query: { enabled: tokenAddress.length === 42 && !!account.address },
  });
  // Derive a single Button State
  const buttonState = useMemo(() => {
    if (isWalletPending) return "wallet-pending";
    if (isConfirming) return "confirming";
    if (isConfirmed) return "success";
    if (writeError || isTxError) return "error";

    // Check balance safely
    if (typeof tokenBalance === "bigint" && totals > 0) {
      if (tokenBalance < BigInt(totals)) return "insufficient";
    }
    return "idle";
  }, [
    isWalletPending,
    isConfirming,
    isConfirmed,
    writeError,
    isTxError,
    tokenBalance,
    totals,
  ]);

  // Clear form ONLY when the transaction is successfully confirmed on-chain
  useEffect(() => {
    if (isConfirmed) {
      setTokenAddress("");
      setRecipientAddress("");
      setTokenAmount("");
      localStorage.removeItem("tsender_form_data");
    }
  }, [isConfirmed]);

  // checking a failed on-chain trascation on the console
  useEffect(() => {
      if (writeError) console.error("Wallet Write Error:", writeError);
      if (isTxError) console.error("Transaction Reverted Error:", isTxError);
    }, [writeError, isTxError]);

  async function getApprovedAmount(
    tSenderAddress: string | null,
  ): Promise<number> {
    // 1. Guard against undefined wallet address
    if (!account.address) {
      alert("Please connect your wallet first.");
      return 0;
    }

    // 2. Safely access the TSender address
    if (!tSenderAddress) {
      alert("Unsupported chain");
      return 0;
    }
    // read from the chain to see if we have approved enough tokens
    const response = await readContract(config, {
      abi: erc20Abi,
      address: tokenAddress as `0x${string}`,
      functionName: "allowance",
      args: [account.address, tSenderAddress as `0x${string}`],
    });
    // THIS IS SAME AS: token.allowance(acount.address, tSenderAddress)
    return response as number;
  }

  async function handleSubmit() {
    // If already approved, send the tokens to the recipients
    // OTHERWISE:
    // Approve our tsender contract to send our tokens
    // Wait for the transaction to be mined
    const tSenderAddress = chainsToTSender[chainId]["tsender"]; //getting the correct chain where TSender contract has been deployed to.
    if (!tSenderAddress) {
      alert("Unsupported chain");
      return;
    }
    const approvedAmount = await getApprovedAmount(tSenderAddress); // will get how much is approved
    // console.log("approvedAmount: ", approvedAmount); //displays the approved amount which in our case will be 0n

    if (approvedAmount < totals) {
      // -Gives us the hash of the transaction once sent to the blockchain
      const approvalHash = await writeContractAsync({
        abi: erc20Abi,
        address: tokenAddress as `0x${string}`,
        functionName: "approve",
        args: [tSenderAddress as `0x${string}`, BigInt(totals)],
      });
      // -BUT wait for the transaction to be mined
      const approvalReceipt = await waitForTransactionReceipt(config, {
        hash: approvalHash,
      });
      console.log("Approval confirmed", approvalReceipt);

      await writeContractAsync({
        abi: tsenderAbi,
        address: tSenderAddress as `0x${string}`,
        functionName: "airdropERC20",
        args: [
          tokenAddress,
          // Comma or new line separated
          recipientAddress
            .split(/[,\n]+/)
            .map((addr) => addr.trim())
            .filter((addr) => addr !== ""),
          tokenAmount
            .split(/[,\n]+/)
            .map((amt) => amt.trim())
            .filter((amt) => amt !== ""),
          BigInt(totals),
        ],
      });
    } else {
      await writeContractAsync({
        abi: tsenderAbi,
        address: tSenderAddress as `0x${string}`,
        functionName: "airdropERC20",
        args: [
          tokenAddress,
          // Comma or new line separated
          recipientAddress
            .split(/[,\n]+/)
            .map((addr) => addr.trim())
            .filter((addr) => addr !== ""),
          tokenAmount
            .split(/[,\n]+/)
            .map((amt) => amt.trim())
            .filter((amt) => amt !== ""),
          BigInt(totals),
        ],
      });
    }
  }

  return (
    <div>
      <InputField
        label="Token Address"
        placeholder="0x..."
        value={tokenAddress}
        onChange={(e) => setTokenAddress(e.target.value)}
      />
      <InputField
        label="Recipient Address"
        placeholder="0x1234, 0x1234"
        value={recipientAddress}
        onChange={(e) => setRecipientAddress(e.target.value)}
      />
      <InputField
        label="Token Amount"
        placeholder="100,200,300..."
        value={tokenAmount}
        onChange={(e) => setTokenAmount(e.target.value)}
      />

      <button
        onClick={handleSubmit}
        disabled={isWalletPending || isConfirming}
        className={`
          relative flex items-center justify-center w-full px-6 py-3 mt-4
          text-white font-semibold rounded-lg shadow-sm transition-all duration-200
          disabled:opacity-75 disabled:cursor-not-allowed
          ${buttonState === "error" ? "bg-red-600 hover:bg-red-700" : ""}
          ${buttonState === "success" ? "bg-green-600 hover:bg-green-700" : ""}
          ${buttonState === "idle" || buttonState === "wallet-pending" || buttonState === "confirming" ? "bg-blue-600 hover:bg-blue-700" : ""}
        `}
      >
        {buttonState === "idle" && "Send Tokens"}

        {buttonState === "wallet-pending" && (
          <span className="flex items-center gap-2">
            <svg
              className="animate-spin h-5 w-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Confirm in Wallet...
          </span>
        )}

        {buttonState === "confirming" && (
          <span className="flex items-center gap-2">
            <svg
              className="animate-spin h-5 w-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Processing Transaction...
          </span>
        )}

        {buttonState === "success" && "✅ Transaction Confirmed!"}
        {buttonState === "error" && "❌ Transaction Failed"}
        {buttonState === "insufficient" && "Insufficient Token Balance"}
      </button>
      <TransactionDetails tokenAddress={tokenAddress} totals={totals} />
    </div>
  );
}
