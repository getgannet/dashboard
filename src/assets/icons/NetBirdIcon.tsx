import Image from "next/image";
import * as React from "react";
import { memo } from "react";
import GannetMark from "@/assets/gannet-mark.svg";
import GannetMarkWhite from "@/assets/gannet-mark-white.svg";

type Props = {
  size?: number;
  className?: string;
};
function NetBirdIcon({ size = 16, className }: Props) {
  return (
    <>
      <Image
        src={GannetMark}
        alt={"Gannet"}
        width={size}
        height={size}
        className={`${className ?? ""} block dark:hidden`}
      />
      <Image
        src={GannetMarkWhite}
        alt={"Gannet"}
        width={size}
        height={size}
        className={`${className ?? ""} hidden dark:block`}
      />
    </>
  );
}

export default memo(NetBirdIcon);
