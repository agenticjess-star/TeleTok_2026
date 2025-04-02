export default function LoadingIndicator() {
  return (
    <div className="mb-6 text-center py-6">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      <p className="mt-3 text-gray-600">Transcribing video... This may take a minute.</p>
    </div>
  );
}
