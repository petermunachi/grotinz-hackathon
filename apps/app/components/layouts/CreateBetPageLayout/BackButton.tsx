// import { AiOutlineArrowLeft } from "react-icons/ai";
// import { useDispatch } from "react-redux";
// import styled from "styled-components";
// import { boulder, mirage } from "styles/colors";

// import { previousStep } from "components/createBetPage/ducks";
// import Portal from "components/shared/Portal";

// const SCLeftButton = styled.button`
//   position: fixed;
//   top: 50%;
//   left: 2rem;
//   transform: translateY(-50%);
//   width: 3rem;
//   height: 3rem;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   border: 2px solid ${ boulder };
//   border-radius: 50%;
//   z-index: 10;
//   background-color: ${ mirage };

//   &:hover svg {
//     transition: all 0.1s ease-out;
//     transform: scale(1.05);
//   }

//   @media only screen and (max-width: 767.9px) {
//     top: initial;
//     bottom: 4rem;
//     left: 1rem;
//     width: 3rem;
//     height: 3rem;
//   }
// `;

// const BackButton = () => {
//   const dispatch = useDispatch();

//   return (
//     <Portal>
//       <SCLeftButton type="button" onClick={() => dispatch(previousStep(null))}>
//         <AiOutlineArrowLeft size={35} color={boulder} />
//       </SCLeftButton>
//     </Portal>
//   );
// };

// export default BackButton;

import { IoChevronBackOutline } from "react-icons/io5";
import { useDispatch } from "react-redux";

import { previousStep } from "components/createBetPage/ducks";

const BackButton = () => {
  const dispatch = useDispatch();

  return (
    <button
      type="button"
      className={`
        absolute top-0
        flex items-center justify-center
        w-9 h-9 rounded-full
        transition-all duration-200
        border border-stateSoft/15
        bg-transparent text-textSubtle hover:text-textSubtle/80
      `}
      onClick={() => dispatch(previousStep(null))}
    >
      <IoChevronBackOutline size={20} className="mx-auto"/>
    </button>
  );
};

export default BackButton;
