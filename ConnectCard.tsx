'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createAppKit, AppKit } from '@reown/appkit-react';
import { createWalletClient, custom } from 'viem';
import { mainnet } from 'viem/chains';

export default function ConnectCard() {
  const [address, setAddress] = useState<string | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const parent = useRef<Window | null>(null);
  const allowedParents = useMemo(
    () => (process.env.NEXT_PUBLIC_ALLOWED_PARENT_ORIGINS || '')
      .split(',').map(s => s.trim()).filter(Boolean),
    []
  );

  useEffect(() => {
    parent.current = window.parent !== window ? window.parent : null;
  }, []);

  async function signInWithEthereum() {
    if (!process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID) {
      alert("Missing NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID");
      return;
    }
    const appkit = createAppKit({
      projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID,
      chains: [mainnet]
    }) as unknown as AppKit;

    const provider: any = await (appkit as any).open();
    if (!provider) return;

    const client = createWalletClient({ chain: mainnet, transport: custom(provider) }) as any;
    const [addr] = await client.request({ method: 'eth_requestAccounts' });

    const { nonce } = await fetch('/api/siwe/nonce').then(r => r.json());
    const domain = window.location.host;
    const uri = window.location.origin;
    const chainId = 1;
    const message = [
      `service: ${process.env.NEXT_PUBLIC_APP_NAME || 'ZEN Wallet DEX'}`,
      `URI: ${uri}`,
      `Version: 1`,
      `Chain ID: ${chainId}`,
      `Nonce: ${nonce}`,
      `Issued At: ${new Date().toISOString()}`,
      `Resources: []`,
      `Statement: Sign in to ${process.env.NEXT_PUBLIC_APP_NAME || 'ZEN Wallet DEX'}`,
      `Domain: ${domain}`,
      `Address: ${addr}`
    ].join("\n");

    const signature = await client.request({ method: 'personal_sign', params: [message, addr] });

    const res = await fetch('/api/siwe/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, signature })
    });
    const data = await res.json();
    if (!data.ok) throw new Error('SIWE verify failed');

    setAddress(data.address);
    setRoles(data.roles || []);

    if (parent.current) {
      allowedParents.forEach(origin => {
        if (!origin) return;
        parent.current!.postMessage({ type: 'ZEN_AUTH', ok: true, address: data.address, roles: data.roles }, origin);
      });
    }
  }

  return (
    <div style={{ width: 380, padding: 24, borderRadius: 16, boxShadow: '0 8px 30px rgba(0,0,0,0.25)', background: '#0f1318', border:'1px solid #1b232d' }}>
      <h2 style={{ marginTop: 0, color:'#e6e9ef' }}>Sign in</h2>
      <p style={{ color: '#93a1b3' }}>Connect your wallet to continue.</p>
      <button onClick={signInWithEthereum} style={{ width: '100%', padding: 12, borderRadius: 12, border: '1px solid #2a3542', cursor: 'pointer', background:'#131922', color:'#e6e9ef' }}>
        Connect Wallet
      </button>

      {address && (
        <div style={{ marginTop: 16, fontSize: 14, color:'#c7d0db' }}>
          <div>Address: {address.slice(0,6)}…{address.slice(-4)}</div>
          <div>Roles: {roles.join(', ') || 'member'}</div>
          <a href="/dashboard" style={{ display: 'inline-block', marginTop: 12, color:'#7fb0ff' }}>Go to dashboard →</a>
        </div>
      )}
    </div>
  );
}
