import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect width="32" height="32" rx="8" fill="currentColor" />
            <path
                d="M9 22V10H15.2C17.4 10 18.8 11.2 18.8 13.2C18.8 14.8 17.9 15.9 16.4 16.3L19.4 22H16.4L13.8 16.7H11.6V22H9ZM11.6 14.6H14.9C15.8 14.6 16.3 14.1 16.3 13.3C16.3 12.5 15.8 12.1 14.9 12.1H11.6V14.6Z"
                fill="white"
            />
            <circle cx="22.5" cy="20.5" r="2.25" fill="#93C5FD" />
        </svg>
    );
}
