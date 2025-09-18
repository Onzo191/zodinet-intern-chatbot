// components/SiteUpdatePopup.tsx
interface Props {
  visible: boolean;
  countdown: number;
}

export default function SiteUpdatePopup({ visible, countdown }: Props) {
  if (!visible) return null;

  return (
    <div
      className='fixed bottom-24 right-8 z-50'
      // Adjust bottom/right to match your chat bubble position
    >
      <div className='bg-white shadow-lg px-4 py-3 rounded-xl border border-gray-200 text-sm flex items-center gap-2'>
        <span className='font-semibold text-red-400'>Chatbot disabled!</span>
        <span className='text-gray-600'>Losing in {countdown}s...</span>
      </div>
    </div>
  );
}
