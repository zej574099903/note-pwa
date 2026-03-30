'use client';

import { useEffect, useState, useCallback, startTransition } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function GlobalLoading() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isLoading, setIsLoading] = useState(false);
    const [prevPath, setPrevPath] = useState('');

    // 使用 startTransition 包裹来确保更新
    const handleRouteChange = useCallback(() => {
        startTransition(() => {
            setIsLoading(true);
        });
    }, []);

    useEffect(() => {
        // 当路径变化时，触发 loading
        const currentPath = pathname + searchParams.toString();
        if (prevPath && prevPath !== currentPath) {
            handleRouteChange();
        }
        setPrevPath(currentPath);

        // 延迟隐藏 loading
        const timer = setTimeout(() => {
            startTransition(() => {
                setIsLoading(false);
            });
        }, 800);

        return () => clearTimeout(timer);
    }, [pathname, searchParams, prevPath, handleRouteChange]);

    // 监听链接点击以更早触发 loading
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const link = target.closest('a');
            if (link && link.href && link.href.startsWith(window.location.origin)) {
                const url = new URL(link.href);
                if (url.pathname !== pathname) {
                    handleRouteChange();
                }
            }
        };

        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, [pathname, handleRouteChange]);

    if (!isLoading) return null;

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                zIndex: 9999,
                height: '3px',
                background: 'linear-gradient(90deg, #3b82f6, #8b5cf6, #3b82f6)',
                backgroundSize: '200% 100%',
                animation: 'loading-bar 1s ease-in-out infinite',
            }}
        />
    );
}
