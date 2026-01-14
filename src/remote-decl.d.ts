declare module "auth/AuthApp" {
  interface MountOptions {
    appRootEl: string;
    initialPath?: string;
    onNavigate?: (path: string) => void;
  }

  interface MountResult {
    onHostNavigate: (nextPathname: string) => void;
    unmount: () => void;
  }

  export const mount: (options: MountOptions) => MountResult;
}