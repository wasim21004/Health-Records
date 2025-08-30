import BrowseRouter from "./BrowseRouter";
import { Web3Provider } from './contexts/Web3Context';

import { library } from "@fortawesome/fontawesome-svg-core";
import {
  faInstagram,
  faFacebookF,
  faLinkedinIn,
} from "@fortawesome/free-brands-svg-icons";

library.add(faInstagram, faFacebookF, faLinkedinIn);

function App() {
  return (
    <Web3Provider>
      <BrowseRouter></BrowseRouter>
    </Web3Provider>
  );
}

export default App;
