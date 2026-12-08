import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            branding: {
                logo_url: string | null;
                favicon_url: string | null;
            };
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
