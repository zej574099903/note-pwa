'use client';

import { useState, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import {
    Bold,
    Italic,
    List,
    ListOrdered,
    Heading1,
    Heading2,
    Heading3,
    Code,
    Quote,
    Link,
    Image,
    Sparkles,
    Loader2,
    Palette,
} from 'lucide-react';

interface MarkdownEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

interface ToolbarButton {
    icon: React.ReactNode;
    label: string;
    action: (text: string, selection: { start: number; end: number }) => { newText: string; newCursorPos: number };
}

export default function MarkdownEditor({ value, onChange, placeholder }: MarkdownEditorProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [showColorPicker, setShowColorPicker] = useState(false);

    const colors = [
        '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4',
        '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280', '#000000',
    ];

    const insertAtCursor = useCallback(
        (before: string, after: string = '', placeholder: string = '') => {
            const textarea = textareaRef.current;
            if (!textarea) return;

            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const selectedText = value.substring(start, end) || placeholder;

            const newText =
                value.substring(0, start) + before + selectedText + after + value.substring(end);

            onChange(newText);

            // 设置新的光标位置
            setTimeout(() => {
                const newPos = start + before.length + selectedText.length;
                textarea.focus();
                textarea.setSelectionRange(newPos, newPos);
            }, 0);
        },
        [value, onChange]
    );

    const toolbarButtons: ToolbarButton[] = [
        {
            icon: <Heading1 className="w-4 h-4" />,
            label: '一级标题',
            action: () => {
                insertAtCursor('# ', '', '标题');
                return { newText: '', newCursorPos: 0 };
            },
        },
        {
            icon: <Heading2 className="w-4 h-4" />,
            label: '二级标题',
            action: () => {
                insertAtCursor('## ', '', '标题');
                return { newText: '', newCursorPos: 0 };
            },
        },
        {
            icon: <Heading3 className="w-4 h-4" />,
            label: '三级标题',
            action: () => {
                insertAtCursor('### ', '', '标题');
                return { newText: '', newCursorPos: 0 };
            },
        },
        {
            icon: <Bold className="w-4 h-4" />,
            label: '粗体',
            action: () => {
                insertAtCursor('**', '**', '粗体文本');
                return { newText: '', newCursorPos: 0 };
            },
        },
        {
            icon: <Italic className="w-4 h-4" />,
            label: '斜体',
            action: () => {
                insertAtCursor('*', '*', '斜体文本');
                return { newText: '', newCursorPos: 0 };
            },
        },
        {
            icon: <List className="w-4 h-4" />,
            label: '无序列表',
            action: () => {
                insertAtCursor('- ', '', '列表项');
                return { newText: '', newCursorPos: 0 };
            },
        },
        {
            icon: <ListOrdered className="w-4 h-4" />,
            label: '有序列表',
            action: () => {
                insertAtCursor('1. ', '', '列表项');
                return { newText: '', newCursorPos: 0 };
            },
        },
        {
            icon: <Code className="w-4 h-4" />,
            label: '代码',
            action: () => {
                insertAtCursor('`', '`', 'code');
                return { newText: '', newCursorPos: 0 };
            },
        },
        {
            icon: <Quote className="w-4 h-4" />,
            label: '引用',
            action: () => {
                insertAtCursor('> ', '', '引用文本');
                return { newText: '', newCursorPos: 0 };
            },
        },
        {
            icon: <Link className="w-4 h-4" />,
            label: '链接',
            action: () => {
                insertAtCursor('[', '](url)', '链接文本');
                return { newText: '', newCursorPos: 0 };
            },
        },
        {
            icon: <Image className="w-4 h-4" />,
            label: '图片',
            action: () => {
                insertAtCursor('![', '](image-url)', '图片描述');
                return { newText: '', newCursorPos: 0 };
            },
        },
    ];

    const handleAiFormat = async () => {
        if (isAiLoading || !value.trim()) return;

        setIsAiLoading(true);
        try {
            const res = await fetch('/api/ai', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'format', content: value }),
            });

            const data = await res.json();
            if (data.result) {
                onChange(data.result);
            }
        } catch (error) {
            console.error('AI 格式化失败:', error);
        } finally {
            setIsAiLoading(false);
        }
    };

    const handleAiContinue = async () => {
        if (isAiLoading || !value.trim()) return;

        setIsAiLoading(true);
        try {
            const res = await fetch('/api/ai', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'continue', prompt: value.slice(-1000) }),
            });

            const data = await res.json();
            if (data.result) {
                onChange(value + '\n\n' + data.result);
            }
        } catch (error) {
            console.error('AI 续写失败:', error);
        } finally {
            setIsAiLoading(false);
        }
    };

    const insertColor = (color: string) => {
        insertAtCursor(`<span style="color: ${color}">`, '</span>', '彩色文本');
        setShowColorPicker(false);
    };

    return (
        <div className="flex flex-col h-full">
            {/* 工具栏 */}
            <div className="flex flex-wrap items-center gap-1 p-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 rounded-t-lg">
                {toolbarButtons.map((btn, idx) => (
                    <button
                        key={idx}
                        onClick={() => btn.action(value, { start: 0, end: 0 })}
                        className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                        title={btn.label}
                    >
                        {btn.icon}
                    </button>
                ))}

                {/* 颜色选择器 */}
                <div className="relative">
                    <button
                        onClick={() => setShowColorPicker(!showColorPicker)}
                        className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                        title="字体颜色"
                    >
                        <Palette className="w-4 h-4" />
                    </button>
                    {showColorPicker && (
                        <div className="absolute top-full left-0 mt-1 p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 grid grid-cols-5 gap-1">
                            {colors.map((color) => (
                                <button
                                    key={color}
                                    onClick={() => insertColor(color)}
                                    className="w-6 h-6 rounded border border-gray-300 dark:border-gray-600 hover:scale-110 transition-transform"
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex-1" />

                {/* AI 功能按钮 */}
                <button
                    onClick={handleAiFormat}
                    disabled={isAiLoading || !value.trim()}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-purple-600 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-900/20 rounded-lg transition-colors disabled:opacity-50"
                >
                    {isAiLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Sparkles className="w-4 h-4" />
                    )}
                    AI 格式整理
                </button>
                <button
                    onClick={handleAiContinue}
                    disabled={isAiLoading || !value.trim()}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg transition-colors disabled:opacity-50"
                >
                    {isAiLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <Sparkles className="w-4 h-4" />
                    )}
                    AI 续写
                </button>
            </div>

            {/* 编辑器主体 */}
            <div className="flex-1 flex overflow-hidden">
                {/* 编辑区 */}
                <div className="w-1/2 border-r border-gray-200 dark:border-gray-700">
                    <textarea
                        ref={textareaRef}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder={placeholder || '开始使用 Markdown 写作...'}
                        className="w-full h-full resize-none bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-mono text-base leading-relaxed p-4 focus:outline-none"
                    />
                </div>

                {/* 预览区 */}
                <div className="w-1/2 overflow-y-auto bg-gray-50 dark:bg-gray-800/50 p-4">
                    <div className="markdown-preview">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            rehypePlugins={[rehypeRaw]}
                            components={{
                                h1: ({ children }) => (
                                    <h1 style={{
                                        fontSize: '2em',
                                        fontWeight: 700,
                                        marginTop: '0.5em',
                                        marginBottom: '0.5em',
                                        borderBottom: '1px solid #e5e7eb',
                                        paddingBottom: '0.3em'
                                    }}>{children}</h1>
                                ),
                                h2: ({ children }) => (
                                    <h2 style={{
                                        fontSize: '1.5em',
                                        fontWeight: 600,
                                        marginTop: '1em',
                                        marginBottom: '0.4em'
                                    }}>{children}</h2>
                                ),
                                h3: ({ children }) => (
                                    <h3 style={{
                                        fontSize: '1.25em',
                                        fontWeight: 600,
                                        marginTop: '0.8em',
                                        marginBottom: '0.3em'
                                    }}>{children}</h3>
                                ),
                                p: ({ children }) => (
                                    <p style={{
                                        marginTop: '0.6em',
                                        marginBottom: '0.6em',
                                        lineHeight: 1.8
                                    }}>{children}</p>
                                ),
                                ul: ({ children }) => (
                                    <ul style={{
                                        paddingLeft: '1.5em',
                                        marginTop: '0.5em',
                                        marginBottom: '0.5em',
                                        listStyleType: 'disc'
                                    }}>{children}</ul>
                                ),
                                ol: ({ children }) => (
                                    <ol style={{
                                        paddingLeft: '1.5em',
                                        marginTop: '0.5em',
                                        marginBottom: '0.5em',
                                        listStyleType: 'decimal'
                                    }}>{children}</ol>
                                ),
                                li: ({ children }) => (
                                    <li style={{ marginTop: '0.2em', marginBottom: '0.2em' }}>{children}</li>
                                ),
                                blockquote: ({ children }) => (
                                    <blockquote style={{
                                        borderLeft: '4px solid #3b82f6',
                                        paddingLeft: '1em',
                                        margin: '1em 0',
                                        color: '#6b7280',
                                        fontStyle: 'italic'
                                    }}>{children}</blockquote>
                                ),
                                code: ({ children, className }) => {
                                    const isInline = !className;
                                    if (isInline) {
                                        return (
                                            <code style={{
                                                background: '#f3f4f6',
                                                padding: '0.2em 0.4em',
                                                borderRadius: '0.25em',
                                                fontSize: '0.875em'
                                            }}>{children}</code>
                                        );
                                    }
                                    return <code className={className}>{children}</code>;
                                },
                            }}
                        >
                            {value || '*预览区域*'}
                        </ReactMarkdown>
                    </div>
                </div>
            </div>
        </div>
    );
}
