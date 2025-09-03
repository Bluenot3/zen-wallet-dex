import { generateSiweMessage } from "siwe";
import { randomBytes } from "crypto";

export function createNonce() {
  return randomBytes(16).toString("base64url");
}

export function siweMessage({ address, chainId, domain, uri, nonce }: {
  address: `0x${string}`; chainId: number; domain: string; uri: string; nonce: string;
}) {
  return generateSiweMessage({
    address,
    chainId,
    domain,
    uri,
    version: "1",
    statement: "Sign in to ZEN Wallet DEX",
    nonce
  });
}
