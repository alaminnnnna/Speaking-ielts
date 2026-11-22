import { Suspense, type ComponentType, type ReactNode } from 'react';
import { useViewport } from '../../hooks/useViewport';

interface ResponsiveViewProps<P extends object> {
  desktop: ComponentType<P>;
  mobile: ComponentType<P>;
  props: P;
  fallback?: ReactNode;
}

export function ScreenSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 py-6">
      <div className="h-4 w-40 animate-pulse rounded-full bg-[#E5E7EB]" />
      <div className="h-10 w-2/3 animate-pulse rounded-2xl bg-[#E5E7EB]" />
      <div className="h-56 w-full animate-pulse rounded-3xl bg-white" />
    </div>
  );
}

export function ResponsiveView<P extends object>({
  desktop: DesktopComponent,
  mobile: MobileComponent,
  props,
  fallback,
}: ResponsiveViewProps<P>) {
  const { mounted, isDesktop } = useViewport();

  if (!mounted) {
    return <>{fallback ?? <ScreenSkeleton />}</>;
  }

  return (
    <Suspense fallback={fallback ?? <ScreenSkeleton />}>
      {isDesktop ? <DesktopComponent {...props} /> : <MobileComponent {...props} />}
    </Suspense>
  );
}
