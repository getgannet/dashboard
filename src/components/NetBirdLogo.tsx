import { cn } from "@utils/helpers";
import Image from "next/image";
import * as React from "react";
import GannetLogoMark from "@/assets/gannet-mark.svg";
import GannetLogoMarkWhite from "@/assets/gannet-mark-white.svg";
import GannetLogoFull from "@/assets/gannet-full.svg";
import GannetLogoFullLight from "@/assets/gannet-full-light.svg";

type Props = {
  size?: "default" | "large";
  mobile?: boolean;
};

const sizes = {
  default: {
    desktop: 20,
    mobile: 30,
  },
  large: {
    desktop: 24,
    mobile: 40,
  },
};

export const NetBirdLogo = ({ size = "default", mobile = true }: Props) => {
  return (
    <>
      {/* Full wordmark — hidden on mobile screens when `mobile` is set.
          Inner images toggle by theme: dark-text variant in light mode,
          light-text variant in dark mode. */}
      <span className={cn("relative", mobile && "hidden md:block")}>
        <Image
          src={GannetLogoFullLight}
          height={sizes[size].desktop}
          alt={"Gannet"}
          className={"block dark:hidden"}
        />
        <Image
          src={GannetLogoFull}
          height={sizes[size].desktop}
          alt={"Gannet"}
          className={"hidden dark:block"}
        />
      </span>
      {mobile && (
        <span className={cn("md:hidden ml-4")}>
          <Image
            src={GannetLogoMark}
            width={sizes[size].mobile}
            height={sizes[size].mobile}
            alt={"Gannet"}
            className={"block dark:hidden"}
          />
          <Image
            src={GannetLogoMarkWhite}
            width={sizes[size].mobile}
            height={sizes[size].mobile}
            alt={"Gannet"}
            className={"hidden dark:block"}
          />
        </span>
      )}
    </>
  );
};
