import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

export interface FeatureFlags {
  billingExport: boolean;
  advancedOrganizationFilters: boolean;
  userSuspension: boolean;
}
export type FeatureFlagKey = keyof FeatureFlags;
type Listener = () => void;

export interface FeatureFlagProvider {
  initialize(): Promise<void>;
  getValue<K extends FeatureFlagKey>(key: K): FeatureFlags[K];
  subscribe(listener: Listener): () => void;
  dispose(): void;
}

export class LocalFeatureFlagProvider implements FeatureFlagProvider {
  protected flags: FeatureFlags = {
    billingExport: true,
    advancedOrganizationFilters: false,
    userSuspension: true,
  };
  private readonly listeners = new Set<Listener>();
  async initialize() {
    await Promise.resolve();
    this.emit();
  }
  getValue<K extends FeatureFlagKey>(key: K) {
    return this.flags[key];
  }
  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  dispose() {
    this.listeners.clear();
  }
  protected emit() {
    this.listeners.forEach((listener) => listener());
  }
}

export class MockLaunchDarklyProvider extends LocalFeatureFlagProvider {
  override async initialize() {
    await new Promise<void>((resolve) => globalThis.setTimeout(resolve, 150));
    this.flags = { billingExport: true, advancedOrganizationFilters: true, userSuspension: true };
    this.emit();
  }
}

const FeatureFlagsContext = createContext<FeatureFlagProvider | null>(null);
export function FeatureFlagProviderRoot({
  provider,
  children,
}: {
  provider: FeatureFlagProvider;
  children: ReactNode;
}) {
  useEffect(() => {
    void provider.initialize();
    return () => provider.dispose();
  }, [provider]);
  return <FeatureFlagsContext.Provider value={provider}>{children}</FeatureFlagsContext.Provider>;
}
export function useFeatureFlag<K extends FeatureFlagKey>(key: K) {
  const provider = useContext(FeatureFlagsContext);
  if (!provider) throw new Error("useFeatureFlag must be used inside FeatureFlagProviderRoot");
  return useSyncExternalStore(
    (listener) => provider.subscribe(listener),
    () => provider.getValue(key),
    () => provider.getValue(key),
  );
}
