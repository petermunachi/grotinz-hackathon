import { useState } from "react";
import { Trans } from "@lingui/react/macro";
import useDomain from "hooks/useDomain";

import BorderButton from "./Buttons/BorderButton";
import GeneralModal from "./Modals/GeneralModal";
import CheckboxWithLabel from "./CheckBox";

interface TitlePropsI {
  children: React.ReactNode;
}

const Title = ({ children }: TitlePropsI) => {
  return <h3 className="mt-5 text-xl !font-semibold">{children}</h3>;
};

const Text = ({ children }: TitlePropsI) => {
  return <p className="my-2 text-xs">{children}</p>;
};

interface PropsI {
  isCheckboxClicked: boolean;
  setIsCheckboxClicked: (isCheckboxClicked: boolean) => void;
  className?: string;
}

const TermsAndConditions = ({ isCheckboxClicked, setIsCheckboxClicked, className = "" }: PropsI) => {
  const { domain } = useDomain();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const handleOnChange = () => setIsCheckboxClicked(!isCheckboxClicked);

  return (
    <div className={`mb-6 ${className}`}>
      <CheckboxWithLabel
        onChange={handleOnChange}
        value={isCheckboxClicked}
        name="terms-and-agreements-checkbox"
        text={
          <Trans>
            Agree to{" "}
            <button type="button" className="text-coolBlue" onClick={() => setIsModalOpen(true)}>
              Ts and Cs
            </button>
          </Trans>
        }
        color="yellow"
      />
      <GeneralModal
        isOpen={isModalOpen}
        setIsOpen={setIsModalOpen}
        className="text-center md:w-[25rem]"
        header="Terms and Conditions"
      >
        <div className="mb-8 h-96 overflow-auto rounded-md border-2 border-solid border-lightGray p-3 pt-0 text-justify">
          <TermsAndConditions.Text>
            <Trans>
              Grotinz is a decentralized IPFS and smart contracts-based community deployment of user generated content
              utilizing the Grotinz smart contracts/tech stack.
              <br />
              Welcome to {domain} (the &quot;Grotinz Site&quot;). The Grotinz Site is provided to you subject to the
              following terms of use conditioned on your acceptance without modification of the terms, conditions, and
              notices contained herein (the &quot;Terms&quot;). Your use of the Grotinz Site constitutes your agreement to
              all such Terms. Please read these terms carefully and keep a copy of them for your reference. Grotinz makes no
              money from the Grotinz site, or from the prediction markets created by the users of the Grotinz site.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              Neither the Grotinz site or Grotinz have any role in the operation of markets created using the Grotinz
              smart contracts, and do not have the ability to spend funds that are held in escrow on-contract, do not
              control how markets are being created, do not approve or reject trades or other transactions on the network,
              and do not have the ability to modify, cancel, undo, or interact with orders on the network.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              PLEASE READ THESE TERMS CAREFULLY. THESE TERMS OF USE GOVERN THE USE OF THE GROTINZ SITE AND APPLY TO ALL
              INTERNET USERS VISITING THE GROTINZ SITE BY ACCESS OR USING THE GROTINZ SITE IN ANY WAY, INCLUDING USING THE
              SERVICES AND RESOURCES AVAILABLE OR ENABLED VIA THE GROTINZ SITE (EACH A &quot;SERVICE&quot; AND COLLECTIVELY,
              THE &quot;SERVICES&quot;). BY BROWSING THE GROTINZ SITES, YOU REPRESENT THAT (1) YOU HAVE READ, UNDERSTAND,
              AND AGREE TO BE BOUND BY THE TERMS OF USE, (2) YOU ARE OF LEGAL AGE TO FORM A BINDING CONTRACT WITH Grotinz,
              AND (3) YOU HAVE THE AUTHORITY TO ENTER INTO THE TERMS OF USE PERSONALLY OR ON BEHALF OF COMPANY YOU
              REPRESENT, AND TO BIND THAT COMPANY TO THE TERMS OF USE. THE TERM &quot;YOU&quot; REFERS TO THE INDIVIDUAL
              OR LEGAL ENTITY, AS APPLICABLE. IF YOU DO NOT AGREE TO BE BOUND BY THE TERMS OF USE, YOU MAY NOT ACCESS OR
              USE THIS GROTINZ SITE OR THE SERVICES.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Title>
            <Trans>
              Electronic Communications
            </Trans>
          </TermsAndConditions.Title>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              Visiting the Grotinz Site or any social channels/media constitutes electronic communications. You consent to
              receive electronic communications and you agree that all agreements, notices, disclosures, and other
              communications that we provide to you electronically, via the Grotinz Site, satisfy any legal requirement that
              such communications be in writing. The foregoing does not affect your statutory rights.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              Grotinz Site do not knowingly collect, either online or offline, personal information from any persons,
              including those under the age of eighteen. If you are under 18, you may not use the Grotinz Site or enter into
              a Customer Agreement.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Title>
            <Trans>Updates</Trans>
          </TermsAndConditions.Title>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              You understand that the Grotinz Site and the related services are evolving. As a result, you may be required
              to accept updates to the Grotinz Site and the related services that you have previously installed or used. You
              acknowledge and agree that any website, documents or services may be updated without notifying you. You may
              need to update third-party software from time to time to use some or all the features and services offered.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Title>
            <Trans>Third Party Services</Trans>
          </TermsAndConditions.Title>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              The Grotinz Site may contain links to other websites (&quot;Linked Sites&quot;). The Linked Sites are not
              under the control of Grotinz or Grotinz Site and are not responsible for the contents of any Linked Site,
              including without limitation any link contained in a Linked Site, or any changes or updates to a Linked
              Site. When you click on a link to a Linked Site, we may not warn you that you have left the Grotinz Site and
              are subject to the terms and conditions (including privacy policies) of another website or destination.
              Grotinz Site is providing these links to you only as a convenience, and the inclusion of any link does not
              imply endorsement by Grotinz Site of the site or any association with its operators. You use the Linked Sites
              at your own risk. When you leave the Grotinz Site, our Terms and policies no longer govern. You should review
              applicable terms and policies, including privacy and data gathering practices, of the Linked Sites, and
              should make whatever investigation you feel necessary or appropriate before proceeding with any transaction
              with any third party.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              Certain services made available via the Grotinz Site are delivered by third party sites and organizations.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Title>
            <Trans>
              Prohibited Uses and Intellectual Property
            </Trans>
          </TermsAndConditions.Title> <br />
          <TermsAndConditions.Text>
            <Trans>
              You are granted a non-exclusive, non-transferable, revocable license to access and use Grotinz Site strictly
              in accordance with these terms of use. As a condition of your use of the Grotinz Site, you warrant to Grotinz
              Site that you will not use the Grotinz Site for any purpose that is unlawful or prohibited by these Terms. You
              may not use the Grotinz Site in any manner that could damage, disable, overburden, or impair the Grotinz Site or
              interfere with any other party&apos;s use and enjoyment of the Grotinz Site. You may not obtain or attempt to
              obtain any materials or information through any means not intentionally made available or provided for
              through the Grotinz Site.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              All content, excluding the content contained in the Virtual floors (prediction markets) created by the
              community and public at large, included on the Grotinz Site, such as text, graphics, logos, images, as well as
              the compilation thereof, and any software used on the Grotinz Site , is the property of Grotinz Site or its
              suppliers and protected by laws that protect intellectual property and proprietary rights. You agree to
              observe and abide by all copyright and other proprietary notices, legends or other restrictions contained in
              any such content and will not make any changes thereto.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              You will not modify, publish, transmit, reverse engineer, participate in the transfer or sale, create
              derivative works, or in any way exploit any of the content, in whole or in part, found on the Grotinz Site.
              Your use of the Grotinz Site does not entitle you to make any unauthorized use of any protected content, and
              in particular you will not delete or alter any proprietary rights or attribution notices in any content. You
              will use protected content solely for your personal use, and will make no other use of the content without
              the express written permission of Grotinz Site and the copyright owner. You agree that you do not acquire any
              ownership rights in any protected content.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              Unless otherwise indicated, all Grotinz Site content is the property of the Grotinz Site or third-party
              licensors.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Title>
            <Trans>
              User responsibility
            </Trans>
          </TermsAndConditions.Title>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              Grotinz Site may be accessed from countries around the world and may contain references to Services and
              content that are not available in your country. Grotinz Site make no representations that the Grotinz Site is
              appropriate or available for use in other locations. Those who access or use the Services or content from
              other countries do so at their own volition and are responsible for compliance with local law.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Title>
            <Trans>Indemnification</Trans>
          </TermsAndConditions.Title>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              You agree to indemnify, defend and hold harmless Grotinz Site , its officers, directors, employees, agents and
              third parties, at all times and in all situations, for any losses, costs, liabilities and expenses
              (including reasonable attorneys&apos; fees) relating to or arising out of your use of or inability to use
              the Grotinz Site and its services, any postings or submissions made by you or other users, your violation of
              any terms of this Agreement or your violation of any rights, including intellectual property rights, of a
              third party, or your violation of any applicable laws, rules or regulations. Grotinz Site reserve the right,
              at its own cost, to assume the exclusive defense and control of any matter otherwise subject to
              indemnification by you, in which event you will fully cooperate with Grotinz Site in asserting any available
              defenses.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              You agree to indemnify, defend and hold harmless Grotinz and Grotinz Site , its officers, directors,
              employees, agents and third parties, at all times and in all situations, for any losses, costs, liabilities
              and expenses (including reasonable attorneys&apos; fees) relating to or arising out of the community led and
              admin led Bet resolution mechanisms.
            </Trans>
            <br />
            <ul className="list-disc pl-8 pt-3">
              <li>
                {" "}
                <Trans>
                  You agree and accept the Bet Resolution Mechanism, which is governed by community led and game
                  theory-based mechanisms to incentivize good behavior on the part of all participants.
                </Trans>
              </li>
              <br />
              <li>
                {" "}
                <Trans>
                  You agree and accept that in case of disputes relating to the results of the Virtual floors and
                  prediction markets, the admin or a community jury will set the binding results. Grotinz or its
                  admins have zero incentive to choose an incorrect outcome as there is no financial gain to be made in
                  doing so.
                </Trans>
              </li>
              <br />
            </ul>
          </TermsAndConditions.Text>
          <TermsAndConditions.Title>
            <Trans>Disclaimer of Certain Liabilities</Trans>
          </TermsAndConditions.Title>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              THE INFORMATION, SOFTWARE, PRODUCTS, AND SERVICES INCLUDED IN OR AVAILABLE THROUGH THE GROTINZ SITE MAY
              INCLUDE INACCURACIES OR TYPOGRAPHICAL ERRORS. CHANGES ARE PERIODICALLY ADDED TO THE INFORMATION HEREIN.
              Grotinz Site AND/OR ITS SUPPLIERS MAY MAKE IMPROVEMENTS AND/OR CHANGES IN THE GROTINZ SITE AT ANY TIME.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              GROTINZ SITE AND/OR ITS SUPPLIERS MAKE NO REPRESENTATIONS ABOUT THE SUITABILITY, RELIABILITY, AVAILABILITY,
              TIMELINESS, AND ACCURACY OF THE INFORMATION, SOFTWARE, PRODUCTS, SERVICES AND RELATED GRAPHICS CONTAINED ON
              THE D GROTINZ SITE FOR ANY PURPOSE. TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, ALL SUCH INFORMATION,
              SOFTWARE, PRODUCTS, SERVICES AND RELATED GRAPHICS ARE PROVIDED &quot;AS IS&quot; WITHOUT WARRANTY OR
              CONDITION OF ANY KIND. Grotinz Site AND/OR ITS SUPPLIERS HEREBY DISCLAIM ALL WARRANTIES AND CONDITIONS WITH
              REGARD TO THIS INFORMATION, SOFTWARE, PRODUCTS, SERVICES AND RELATED GRAPHICS, INCLUDING ALL IMPLIED
              WARRANTIES OR CONDITIONS OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE AND NON-INFRINGEMENT.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL GROTINZ SITE AND/OR ITS SUPPLIERS BE
              LIABLE FOR ANY DIRECT, INDIRECT, PUNITIVE, INCIDENTAL, SPECIAL, CONSEQUENTIAL DAMAGES OR ANY DAMAGES
              WHATSOEVER INCLUDING, WITHOUT LIMITATION, DAMAGES FOR LOSS OF USE, DATA OR PROFITS, ARISING OUT OF OR IN ANY
              WAY CONNECTED WITH THE USE OR PERFORMANCE OF THE GROTINZ SITE , WITH THE DELAY OR INABILITY TO USE THE Grotinz
              Site OR RELATED SERVICES, THE PROVISION OF OR FAILURE TO PROVIDE SERVICES, OR FOR ANY INFORMATION, SOFTWARE,
              PRODUCTS, SERVICES AND RELATED GRAPHICS OBTAINED THROUGH THE Grotinz Site , OR OTHERWISE ARISING OUT OF THE
              USE OF THE GROTINZ SITE, WHETHER BASED ON CONTRACT, TORT, NEGLIGENCE, STRICT LIABILITY OR OTHERWISE, EVEN IF
              GROTINZ SITE OR ANY OF ITS SUPPLIERS HAS BEEN ADVISED OF THE POSSIBILITY OF DAMAGES. IF YOU ARE DISSATISFIED
              WITH ANY PORTION OF THE GROTINZ SITE, YOUR SOLE AND EXCLUSIVE REMEDY IS TO DISCONTINUE USING THE GROTINZ SITE.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Title>
            <Trans>Termination/Access Restriction</Trans>
          </TermsAndConditions.Title>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              Grotinz Site reserve the right, in their sole discretion, to terminate your access to the Grotinz Site and its
              related services or any portion thereof at any time, without notice.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              You agree that no joint venture, partnership, employment, or agency relationship exists between you and
              Grotinz Site as a result of this agreement or use of the Grotinz Site. Grotinz Site performance of this agreement
              is subject to existing laws and legal process, and nothing contained in this agreement is in derogation of
              Grotinz Site right to comply with governmental, court and law enforcement requests or requirements relating to
              your use of the Grotinz Site or information provided to or gathered by Grotinz Site with respect to such use. If
              any part of this agreement is determined to be invalid or unenforceable pursuant to applicable law
              including, but not limited to, the warranty disclaimers and liability limitations set forth above, then the
              invalid or unenforceable provision will be deemed superseded by a valid, enforceable provision that most
              closely matches the intent of the original provision and the remainder of the agreement shall continue in
              effect.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              Unless otherwise specified herein, this agreement constitutes the entire agreement between the user and
              Grotinz Site with respect to the Grotinz Site and it supersedes all prior or contemporaneous communications and
              proposals, whether electronic, oral or written, between the user and Grotinz Site with respect to the Grotinz
              Site, except for any Customer Agreement into which you enter with Grotinz Site. In the case of any conflict,
              the terms of that Customer Agreement will control. A printed version of this agreement and of any notice
              given in electronic form shall be admissible in judicial or administrative proceedings based upon or
              relating to this agreement to the same extent and subject to the same conditions as other business documents
              and records originally generated and maintained in printed form. It is the express wish to the parties that
              this agreement and all related documents be written in English.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Title>
            <Trans>Assignment</Trans>
          </TermsAndConditions.Title>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              The Terms, and your rights and obligations hereunder, may not be assigned, subcontracted, delegated or
              otherwise transferred by you without prior written consent from Grotinz Site, and any attempted assignment,
              subcontract, delegation, or transfer in violation of the foregoing will be null and void.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Title>
            <Trans>Changes to Terms</Trans>
          </TermsAndConditions.Title>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              Grotinz Site reserve the right, in its sole discretion, to change the Terms under which Grotinz Site are
              offered. The most current version of the Terms will supersede all previous versions. Grotinz Site encourage
              you to periodically review the Terms to stay informed of our updates.
            </Trans>
          </TermsAndConditions.Text>
          <br />
          <TermsAndConditions.Title>
            <Trans>Contact Us</Trans>
          </TermsAndConditions.Title>
          <br />
          <TermsAndConditions.Text>
            <Trans>
              Grotinz Site welcomes your questions or comments regarding the Terms via the flagging mechanism embedded in
              the Virtual floors
            </Trans>
          </TermsAndConditions.Text>
          <br />
        </div>
        <BorderButton
          className="text-sm w-full h-12"
          onClick={() => {
            setIsCheckboxClicked(true);
            setIsModalOpen(false);
          }}
        >
          <Trans>I accept the terms and conditions</Trans>
        </BorderButton>
      </GeneralModal>
    </div>
  );
};

TermsAndConditions.Title = Title;
TermsAndConditions.Text = Text;

export default TermsAndConditions;
