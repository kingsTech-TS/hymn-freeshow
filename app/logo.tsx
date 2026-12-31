import Image from "next/image";
import churchLogo from "@/public/logo.png";
import boardIcon from "./icon.svg";

/** The site's logo: the hymn board from the browser tab joined to the church's own logo. */
export function Logo() {
  return (
    // White, because the church logo is cut out with white edges.
    <div className="flex w-fit flex-none overflow-hidden rounded-lg bg-white">
      <Image src={boardIcon} alt="" className="size-20 sm:size-24" />
      <Image
        src={churchLogo}
        alt="Christ's Chosen Church of God International"
        sizes="96px"
        loading="eager"
        className="size-20 p-1 sm:size-24"
      />
    </div>
  );
}
