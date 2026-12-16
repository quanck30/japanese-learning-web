import type { NextConfig } from "next";
// AGENTS.md を自動生成させない（指示は CLAUDE.md にまとめる）
const nextConfig: NextConfig = { agentRules: false, experimental: { agentUpgrade: false } };
export default nextConfig;
