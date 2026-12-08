import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <div className="flex items-center gap-2.5">
            <AppLogoIcon className="size-8 shrink-0 text-primary" />
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold tracking-tight text-foreground">
                    RTRw Studio
                </span>
                <span className="truncate text-[11px] font-medium text-muted-foreground">
                    Internal Ops
                </span>
            </div>
        </div>
    );
}
