(function ($) {
    var defaults = {
        sm: 540,
        md: 720,
        lg: 960,
        xl: 1199,
        navbar_expand: 'xl'
    };
    $.fn.bootnavbar = function () {
        var screen_width = $(document).width();
        if (screen_width >= defaults.xl) {
            $(this).find('.dropdown').hover(function () {
                $(this).addClass('show');
                $(this).find('.dropdown-menu').first().addClass('show').addClass('animated fadeIn').one('animationend oAnimationEnd mozAnimationEnd webkitAnimationEnd', function () {
                    $(this).removeClass('animated fadeIn');
                });
            }, function () {
                $(this).removeClass('show');
                $(this).find('.dropdown-menu').first().removeClass('show');
            });
        }
        $('.dropdown-menu a.dropdown-toggle').on('click', function (e) {
            if (!$(this).next().hasClass('show')) {
                $(this).parents('.dropdown-menu').first().find('.show').removeClass("show");
            }
            var $subMenu = $(this).next(".dropdown-menu");
            $subMenu.toggleClass('show');

            $(this).parents('li.nav-item.dropdown.show').on('hidden.bs.dropdown', function (e) {
                $('.dropdown-submenu .show').removeClass("show");
            });
            return false;
        });
    };
})(jQuery);
$(function () {
    $('#mbHeader').bootnavbar();
})
$(document).ready(function () {
    var width = $(window).width();
    var height = $(window).height();
    if ((width >= 568)) {
        $(window).scroll(function () {
            $(this).scrollTop() > 100 ? $(".scrollToTop").fadeIn() : $(".scrollToTop").fadeOut();
        }), $(".scrollToTop").click(function () {
            return $("html, body").animate({
                scrollTop: 0,
            }, 800), !1;
        });
    } else {
        $(".scrollToTop").hide();
    };
    // ----- Font Size Increase / Decrease ----- //
    $("#smFont").on("click", function () {
        $(".font-size a").removeClass("active");
        $(this).addClass("active");

        $("p").css("font-size", ".875rem");
        $(".mb-inner-heading h1").css("font-size", "3rem");
        $(".mb-heading-secondary").css("font-size", "2rem");
        $(".mb-sub-heading").css("font-size", "2rem");
        $(".mb-accordion .accordion-header h2").css("font-size", "2rem")
        $(".in-news-heading").css("font-size", "1.75rem");
        $(".awards-section .award-text h2,.support-text h2").css("font-size", "2rem");
        $(".btn-mb-primary,.btn-mb-secondary").css("font-size", ".875rem");
        $(".btn-sm").css("font-size", ".75rem");
        $(".listing-mb-primary li,.mb-list-inner li").css("font-size", "0.875rem");
        $(".amb-section-2 h2").css("font-size", "1.25rem")
        $(".mb-footer .footer-top,.mb-footer .footer-top p").css("font-size", "0.875rem")
        $(".footer-copy p").css("font-size", "0.75rem")
        $(".program-nepal").css("font-size", "1.2rem")
        $(".school-report-text h4").css("font-size", "1.2rem")
        $(".school-report-text h3").css("font-size", "1.875rem")
        $(".cont-program .program-list h5").css("font-size", "1rem")
    });
    $("#mdFont").on("click", function () {
        $(".font-size a").removeClass("active");
        $(this).addClass("active");

        $("p").css("font-size", "1rem");
        $(".mb-inner-heading h1").css("font-size", "3.5rem");
        $(".mb-heading-secondary").css("font-size", "2rem");
        $(".mb-sub-heading").css("font-size", "2.5rem");
        $(".mb-accordion .accordion-header h2").css("font-size", "2.5rem")
        $(".in-news-heading").css("font-size", "2rem");
        $(".awards-section .award-text h2,.support-text h2").css("font-size", "2.5rem");
        $(".btn-mb-primary,.btn-mb-secondary").css("font-size", "1rem");
        $(".btn-sm").css("font-size", ".8rem");
        $(".listing-mb-primary li,.mb-list-inner li").css("font-size", "1rem");
        $(".amb-section-2 h2").css("font-size", "1.5rem")
        $(".mb-footer .footer-top,.mb-footer .footer-top p").css("font-size", "0.875rem")
        $(".footer-copy p").css("font-size", "0.75rem")
        $(".program-nepal").css("font-size", "1.5rem")
        $(".school-report-text h4").css("font-size", "1.5rem")
        $(".school-report-text h3").css("font-size", "2rem")
        $(".cont-program .program-list h5").css("font-size", "1.2rem")
    });
    $("#lgFont").on("click", function () {
        $(".font-size a").removeClass("active");
        $(this).addClass("active");

        $("p").css("font-size", "1.25rem");
        $(".mb-inner-heading h1").css("font-size", "4.0625rem");
        $(".mb-heading-secondary").css("font-size", "3.25rem");
        $(".mb-sub-heading").css("font-size", "2.8125rem");
        $(".mb-accordion .accordion-header h2").css("font-size", "2.8125rem")
        $(".in-news-heading").css("font-size", "2.2rem");
        $(".awards-section .award-text h2,.support-text h2").css("font-size", "3.25rem");
        $(".btn-mb-primary,.btn-mb-secondary").css("font-size", "1.125rem");
        $(".btn-sm").css("font-size", ".875rem");
        $(".listing-mb-primary li,.mb-list-inner li").css("font-size", "1.25rem");
        $(".amb-section-2 h2").css("font-size", "1.875rem")
        $(".mb-footer .footer-top,.mb-footer .footer-top p").css("font-size", "0.875rem")
        $(".footer-copy p").css("font-size", "0.75rem")
        $(".program-nepal").css("font-size", "1.75rem")
        $(".school-report-text h4").css("font-size", "1.875rem")
        $(".school-report-text h3").css("font-size", "2.75rem")
        $(".cont-program .program-list h5").css("font-size", "1.5rem")
    });
    $('.popup-youtube, .popup-vimeo, .popup-gmaps').magnificPopup({
        type: 'iframe',
        gallery: {
            enabled: true
        },
        iframe: {
            markup: '<div class="mfp-iframe-scaler">' +
                '<div class="mfp-close"></div>' +
                '<iframe class="mfp-iframe" frameborder="0" allowfullscreen></iframe>' +
                '<div class="mfp-title">Some caption</div>' +
                '</div>',
            patterns: {
                youtube: {
                    index: 'youtube.com/',
                    id: 'v=',
                    src: '//www.youtube.com/embed/%id%?rel=0&autoplay=0'
                }
            }
        },
        closeOnBgClick: false
    });
});