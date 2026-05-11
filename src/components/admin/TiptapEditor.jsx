import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'

/**
 * Stores JSON (Tiptap doc) — same shape you can later send to AI agents for refactors.
 */
export default function TiptapEditor({ value, onChange, placeholder = 'Write your post…' }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content:
      value && typeof value === 'object' && Object.keys(value).length > 0
        ? value
        : { type: 'doc', content: [] },
    editorProps: {
      attributes: {
        class:
          'max-w-none min-h-[220px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-900 focus:outline-none dark:border-white/10 dark:bg-slate-950 dark:text-slate-100',
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getJSON())
    },
  })

  if (!editor) return null

  return <EditorContent editor={editor} />
}
