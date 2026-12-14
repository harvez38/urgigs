import type { PropsWithChildren } from "react";
import { useServerDocumentContext } from "expo-router/html";

// The page shell. Unlike Expo's default, it keeps normal page scrolling,
// because these screens were built as regular web pages.
export default function Root({ children }: PropsWithChildren) {
  const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } = useServerDocumentContext();
  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>UrGigs</title>
        <meta name="description" content="UrGigs connects Jacksonville businesses with on-demand workers for shifts." />
        <link rel="icon" href="/_cdn/static/9597f79d-639d-4cd9-ab83-d68375826ca9.png" />
        <link rel="apple-touch-icon" href="/_cdn/static/9597f79d-639d-4cd9-ab83-d68375826ca9.png" />
        <style dangerouslySetInnerHTML={{ __html: "#root{display:block!important;min-height:100%}" }} />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
