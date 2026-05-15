import store from "@/content/store.json";

export function GoogleMap() {
  return (
    <div className="aspect-[4/3] w-full overflow-hidden rounded border border-outline-variant">
      <iframe
        title={`Map to ${store.name}`}
        src={store.mapEmbedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-full w-full"
      />
    </div>
  );
}
