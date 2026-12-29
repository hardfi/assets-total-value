import React, { useEffect, useState } from 'react';

import { Flex } from 'rebass';

import supabase from '../api/supabase';
import BabyTracker from './BabyTracker';
import { CurrencyBanner } from './CurrencyBanner';
import { LiabilitiesList } from './LiabilitiesList';
import { LiabilitiesListWithCheckboxes } from './LiabilitiesListWithCheckboxes';
import LinksList from './LinksList';
import ShoppingList from './ShoppingList';

import { TabPanel, TabView } from 'primereact/tabview';
import styled from 'styled-components';

const Shopping = () => {
  const [activeTabIndex, setActiveTabIndex] = useState<number>(0);
  const [theme, setTheme] = useState<string>('pink');

  useEffect(() => {
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
      setTheme(currentTheme);
    }
  }, []);

  // A stray tap at 3am would mean digging out the token one-handed, so confirm.
  const signOut = () => {
    if (window.confirm('Wylogować?')) {
      supabase.auth.signOut();
    }
  };

  const changeTheme = () => {
    const currentTheme = localStorage.getItem('theme');
    let newTheme = 'pink';
    if (currentTheme && currentTheme === 'pink') {
      newTheme = 'dark';
    }
    localStorage.setItem('theme', newTheme);
    setTheme(newTheme);
  };

  return (
    <Wrapper
      className="card"
      width="100vw"
      theme={theme}
      flexDirection="column"
      alignItems="center"
    >
      <BannerContainer>
        <CurrencyBanner>
          <Flex>
            <ThemeButton onClick={changeTheme}>C</ThemeButton>
            <ThemeButton onClick={signOut} title="Wyloguj" style={{ marginLeft: 6 }}>
              <i className="pi pi-sign-out" style={{ fontSize: 12 }} />
            </ThemeButton>
          </Flex>
        </CurrencyBanner>
      </BannerContainer>
      <TabView
        activeIndex={activeTabIndex}
        onTabChange={(e) => setActiveTabIndex(e.index)}
        style={{ marginTop: '60px' }}
      >
        <TabPanel header="👶">
          <BabyTracker theme={theme} />
        </TabPanel>
        <TabPanel header="🛒">
          <ShoppingList listNumber={0} theme={theme} />
        </TabPanel>
        <TabPanel header="🏡">
          <ShoppingList listNumber={1} theme={theme} />
        </TabPanel>
        <TabPanel header="🔗">
          <LinksList listNumber={2} theme={theme} />
        </TabPanel>
        <TabPanel header="💰">
          <LiabilitiesList theme={theme} />
        </TabPanel>
        <TabPanel header="💰">
          <LiabilitiesListWithCheckboxes theme={theme} />
        </TabPanel>
      </TabView>
    </Wrapper>
  );
};

const Wrapper = styled(Flex)<{ theme?: string }>`
  --color-main: ${({ theme }) => (theme === 'pink' ? 'pink' : '#5163c7')};
  --color-lightmain: ${({ theme }) => (theme === 'pink' ? 'rgba(255, 192, 203, 0.3)' : '#adb9ff')};
  --color-deepmain: ${({ theme }) => (theme === 'pink' ? 'deeppink' : '#304096')};
  --color-text: ${({ theme }) => (theme === 'pink' ? 'var(--gray-700)' : 'white')};

  /* Supplements get their own hue so a dose is never mistaken for a nappy
     change. Teal reads as clearly "other" against both the pink and the
     indigo palette, and keeps contrast with --color-text in each. */
  --color-supplement: ${({ theme }) => (theme === 'pink' ? '#b2dfdb' : '#2f7d78')};
  --color-supplement-deep: ${({ theme }) => (theme === 'pink' ? '#00695c' : '#9fe3dc')};

  .p-tabview {
    width: 100%;
  }

  .p-tabview .p-tabview-nav li .p-tabview-nav-link:not(.p-disabled):focus {
    box-shadow: none;
  }
`;

const BannerContainer = styled.div`
  width: 100%;
  padding: 0 16px;
  position: relative;
`;

const ThemeButton = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  top: 14px;
  right: 16px;
  border-radius: 4px;
  border: 1px solid gray;
  width: 28px;
  height: 28px;
  font-weight: bold;
  color: var(--color-text);
  background-color: var(--color-main);
  z-index: 1;
`;

export default Shopping;
