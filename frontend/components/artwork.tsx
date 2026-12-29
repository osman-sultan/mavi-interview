"use client"

import { ImageBrokenIcon } from "@phosphor-icons/react"
import Image from "next/image"
import { useState } from "react"
import { cn } from "@/lib/utils"

/** Decorative: the Pokémon's name is always written next to it. */
export function Artwork({
  src,
  className,
}: {
  src: string
  className?: string
}) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <span className={cn("flex items-center justify-center", className)}>
        <ImageBrokenIcon aria-hidden className="size-8 text-muted-foreground" />
      </span>
    )
  }
  return (
    <Image
      src={src}
      alt=""
      width={128}
      height={128}
      className={cn("object-contain", className)}
      onError={() => setFailed(true)}
    />
  )
}
