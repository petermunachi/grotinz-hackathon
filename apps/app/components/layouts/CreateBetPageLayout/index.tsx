import { useEffect, useRef } from 'react';
import useResponsive from 'hooks/useResponsive';
import { useAppSelector } from 'redux/store';

import BackButton from './BackButton';

interface Props {
  children: React.ReactNode;
}

const CreateBetPageLayout = ({ children }: Props) => {
  const { isMobile } = useResponsive();

  const { step } = useAppSelector(state => state.createBetReducer);

  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mainRef.current && step) mainRef.current.scrollTo(0, 0);
  }, [step, mainRef.current]);

  return (
    <>
      {step > 1 && isMobile && (
        <>
          <BackButton />
        </>
      )}
      <section ref={mainRef} className={`${isMobile ? "pt-6" : ""}`}>
        {children}
      </section>
    </>
  );
};

export default CreateBetPageLayout;
