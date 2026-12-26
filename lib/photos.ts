import type { StaticImageData } from "next/image";
import beginner from "@/public/images/gym/beginner.jpg";
import cardio from "@/public/images/gym/cardio.jpg";
import functional from "@/public/images/gym/functional.jpg";
import groupClasses from "@/public/images/gym/group-classes.jpg";
import hero from "@/public/images/gym/hero.jpg";
import imageBreak from "@/public/images/gym/image-break.jpg";
import rack from "@/public/images/gym/rack.jpg";
import strength from "@/public/images/gym/strength.jpg";
import trial from "@/public/images/gym/trial.jpg";
import yoga from "@/public/images/gym/yoga-mobility.jpg";

/*
 * Every photo used on the site, in one place. Components import only from here.
 *
 * To swap a photo: grade the new file with `npm run photos:grade -- <file> <name>`
 * (same name to replace in place), then update its alt text below. Width, height
 * and the blur placeholder come from the static import automatically.
 *
 * Current photos are illustrative stock images (Unsplash), not the MyFitness gym.
 * Alt text describes what is in the picture, never "our gym".
 */

export type Photo = {
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
  alt: string;
  /** CSS object-position for cropped (object-cover) use. */
  position: string;
};

function photo(image: StaticImageData, alt: string, position = "50% 50%"): Photo {
  return {
    src: image.src,
    width: image.width,
    height: image.height,
    blurDataURL: image.blurDataURL ?? "",
    alt,
    position,
  };
}

export const photos = {
  hero: photo(hero, "A lifter, head down, grips a loaded barbell in a dark gym before a pull", "68% 50%"),
  imageBreak: photo(imageBreak, "Black and white photo of a person doing a pull-up on a rack, seen from behind", "50% 30%"),
  trial: photo(trial, "Empty squat rack with a loaded barbell in front of a window at sunset"),
  rack: photo(rack, "Black and white photo of a squat rack, bench and a row of dumbbells in a quiet gym"),
  /** Keyed by programme slug (see scripts/seed-data.ts). */
  programmes: {
    "strength-training": photo(strength, "Hands setting up on a loaded barbell on a rubber gym floor"),
    cardio: photo(cardio, "Black and white photo of treadmills and cross trainers by tall windows"),
    "functional-training": photo(functional, "Two battle ropes mid-wave on a concrete training floor", "40% 50%"),
    "group-classes": photo(groupClasses, "Open training floor with benches, racks, turf and gymnastic rings"),
    "yoga-and-mobility": photo(yoga, "Person in a downward dog stretch on a yoga mat"),
    "beginner-programme": photo(beginner, "Close-up of dumbbells lined up on a rack"),
  } as Record<string, Photo>,
  /**
   * Real photos of the MyFitness gym only. The facilities strip on the home page
   * stays hidden while this is empty.
   */
  facilities: [] as Photo[],
};

export function getProgrammePhoto(slug: string): Photo | undefined {
  return photos.programmes[slug];
}
