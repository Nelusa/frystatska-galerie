import { LeaveIcon } from "@sanity/icons/Leave"
import { Button, Card, Flex, Text } from "@sanity/ui"
import { useWorkspace } from "sanity"
import { useRouter } from "sanity/router"

import { websiteUrl } from "../website"

/** The way back to the menu, to the website and out. Search, releases and tools stay out of sight. */
export function Navbar() {
  const router = useRouter()
  const { auth } = useWorkspace()

  return (
    <Card
      borderBottom
      padding={2}>
      <Flex
        align="center"
        gap={1}>
        <Button
          mode="bleed"
          padding={3}
          onClick={() => router.navigateUrl({ path: "/structure" })}>
          <Text
            size={2}
            weight="semibold">Správa galerie</Text>
        </Button>
        <Flex
          flex={1}
          justify="flex-end"
          gap={1}>
          <Button
            as="a"
            href={websiteUrl}
            target="_blank"
            rel="noopener"
            mode="bleed"
            padding={3}
            fontSize={2}
            text="Otevřít web" />
          <Button
            mode="bleed"
            padding={3}
            fontSize={2}
            icon={LeaveIcon}
            aria-label="Odhlásit se"
            onClick={() => auth.logout?.()} />
        </Flex>
      </Flex>
    </Card>
  )
}
