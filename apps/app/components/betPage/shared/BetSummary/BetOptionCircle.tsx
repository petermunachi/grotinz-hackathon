import styled from "styled-components";

import InfoModal from "components/shared/Modals/InfoModal";

interface CircleI {
  color: string;
}

export const SCCircle = styled.div<CircleI>`
  width: 1rem;
  min-width: 1rem;
  height: 1rem;
  min-height: 1rem;
  border-radius: 50%;
  background-color: ${ (props) => props.color };
`;

interface PropsI {
  title: string;
  color: string;
}

const BetOptionCircle = ({ title, color }: PropsI) => {
  return (
    <InfoModal text={title} modalClassName="!w-fit">
      <SCCircle color={color} />
    </InfoModal>
  );
};

export default BetOptionCircle;
