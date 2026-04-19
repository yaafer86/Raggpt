import { unstable_noStore as noStore } from "next/cache";
import { InstantSSRAutoRefresh } from "@/components/SSRAutoRefresh";
<<<<<<<< HEAD:web/src/app/app/nrf/side-panel/page.tsx
import NRFPage from "@/app/app/nrf/NRFPage";
========
import NRFPage from "@/app/nrf/NRFPage";
>>>>>>>> origin/main:web/src/app/nrf/side-panel/page.tsx
import { NRFPreferencesProvider } from "@/components/context/NRFPreferencesContext";

/**
 * NRF Side Panel Route - No Auth Required
 *
 * Side panel variant — no NRFChrome overlay needed since the side panel
 * has its own header (logo + "Open in Onyx" button) and doesn't show
 * the mode toggle or footer.
 */
export default async function Page() {
  noStore();

  return (
    <>
      <InstantSSRAutoRefresh />
      <NRFPreferencesProvider>
        <NRFPage isSidePanel />
      </NRFPreferencesProvider>
    </>
  );
}
