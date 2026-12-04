import React from "react";
import Image from "next/image";
import { MainReview } from "../../../app/models/main-review";

const SingleItem = ({ testimonial }: { testimonial: MainReview }) => {
  return (
    <div className="shadow-testimonial bg-white rounded-[10px] py-7.5 px-4 sm:px-8.5 m-1">
      <div className="flex items-center gap-1 mb-5">
        <Image src="/resources/icons/icon-star.svg" alt="star icon" width={15} height={15} />
        <Image src="/resources/icons/icon-star.svg" alt="star icon" width={15} height={15} />
        <Image src="/resources/icons/icon-star.svg" alt="star icon" width={15} height={15} />
        <Image src="/resources/icons/icon-star.svg" alt="star icon" width={15} height={15} />
        <Image src="/resources/icons/icon-star.svg" alt="star icon" width={15} height={15} />
      </div>

      <p className="text-dark mb-6">{testimonial.review}</p>

      <a href="#" className="flex items-center gap-4">
        <div className="w-12.5 h-12.5 rounded-full overflow-hidden">
          <Image
            src={testimonial.imageUrl}
            alt="author"
            className="w-12.5 h-12.5 rounded-full overflow-hidden"
            width={50}
            height={50}
          />
        </div>

        <div>
          <h3 className="font-medium text-dark">{testimonial.name}</h3>
        </div>
      </a>
    </div>
  );
};

export default SingleItem;
