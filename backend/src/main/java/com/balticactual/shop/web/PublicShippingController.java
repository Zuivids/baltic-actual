package com.balticactual.shop.web;

import com.balticactual.shop.service.OmnivaTerminalService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/shipping")
public class PublicShippingController {

    private final OmnivaTerminalService terminals;

    public PublicShippingController(OmnivaTerminalService terminals) {
        this.terminals = terminals;
    }

    @GetMapping("/omniva/terminals")
    public List<OmnivaTerminalService.Terminal> omnivaTerminals() {
        return terminals.list();
    }
}
