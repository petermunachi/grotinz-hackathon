import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom";

interface PropsI {
  children: React.ReactNode;
  className?: string[];
  el?: string;
}

const Portal = ({ children, className = [""], el = "div" }: PropsI) => {
  const [container] = useState(() => {
    // This will be executed only on the initial render
    // https://reactjs.org/docs/hooks-reference.html#lazy-initial-state
    return document.createElement(el);
  });

  useEffect(() => {
    const allClassNames = ["root-portal", ...className];
    allClassNames.forEach((theClassName) => {
      if (theClassName) container.classList.add(theClassName);
    });

    document.body.appendChild(container);

    return () => {
      document.body.removeChild(container);
    };
  }, []);

  return ReactDOM.createPortal(<>{children}</>, container);
};

export default Portal;
