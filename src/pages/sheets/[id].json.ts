import type { APIRoute, GetStaticPaths } from "astro"

import { getSheets } from "@/lib/nav-data"
import type { Sheet } from "@/lib/sheet"

/** build 時為每個導航項目輸出 /sheets/{id}.json，點書籍圖示時才下載 */
export const getStaticPaths = (async () => {
  const sheets = await getSheets()
  return sheets.map(({ id, sheet }) => ({ params: { id }, props: { sheet } }))
}) satisfies GetStaticPaths

export const GET: APIRoute<{ sheet: Sheet }> = ({ props }) =>
  Response.json(props.sheet)
