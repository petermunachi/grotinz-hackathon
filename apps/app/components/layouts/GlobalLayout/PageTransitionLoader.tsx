import { useEffect } from "react";
import useReduxHelper from "hooks/useReduxHelper";
import Router from "next/router";
import NProgress from "nprogress";
import styled from "styled-components";
import { coolBlue } from "styles/colors";

import "nprogress/nprogress.css";

const darkSupernova = "#ffcb01db";

const SCWrapper = styled.div`
  z-index: 100000;

  #nprogress .bar {
    background: ${ coolBlue };
    height: 0.5rem;
    z-index: 100000;
  }

  #nprogress .peg {
    display: block;
    position: absolute;
    right: 0px;
    width: 100px;
    height: 100%;
    box-shadow: 0 0 10px ${ darkSupernova }, 0 0 5px ${ darkSupernova };
    opacity: 1;
    -webkit-transform: rotate(3deg) translate(0px, -0.5rem);
    -ms-transform: rotate(3deg) translate(0px, -0.5rem);
    transform: rotate(3deg) translate(0px, -0.5rem);
  }
`;

NProgress.configure({
  parent: "#page-transition-loader",
  showSpinner: false,
});

const PageTransitionLoader = () => {
  const { resetReduxStatePageNumber } = useReduxHelper();


  useEffect(() => {
    const handleRouteStart = () => NProgress.start();
    const handleRouteDone = () => {
      resetReduxStatePageNumber();
      NProgress.done();
    };

    Router.events.on("routeChangeStart", handleRouteStart);
    Router.events.on("routeChangeComplete", handleRouteDone);
    Router.events.on("routeChangeError", handleRouteDone);

    return () => {
      // Make sure to remove the event handler on unmount!
      Router.events.off("routeChangeStart", handleRouteStart);
      Router.events.off("routeChangeComplete", handleRouteDone);
      Router.events.off("routeChangeError", handleRouteDone);
    };
  }, []);

  return (
    <SCWrapper id="page-transition-loader" className="fixed left-0 top-0 h-2 w-full" />
  );
};

export default PageTransitionLoader;
